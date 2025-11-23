import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const savingsGoals = await db.savingsGoal.findMany({
      where: { userId },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(savingsGoals)
  } catch (error) {
    console.error('Error fetching savings goals:', error)
    return NextResponse.json({ error: 'Failed to fetch savings goals' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, targetAmount, currentAmount, targetDate, userId } = body

    if (!name || !targetAmount || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if savings goal with same name already exists for this user
    const existingGoal = await db.savingsGoal.findFirst({
      where: {
        name,
        userId
      }
    })

    if (existingGoal) {
      return NextResponse.json({ error: 'Savings goal with this name already exists' }, { status: 400 })
    }

    const savingsGoal = await db.savingsGoal.create({
      data: {
        name,
        targetAmount: parseFloat(targetAmount),
        currentAmount: parseFloat(currentAmount) || 0,
        targetDate: targetDate ? new Date(targetDate) : null,
        userId
      }
    })

    // Create sync record
    await db.syncRecord.create({
      data: {
        userId,
        entityType: 'SavingsGoal',
        entityId: savingsGoal.id,
        action: 'CREATE',
        data: JSON.stringify(savingsGoal)
      }
    })

    return NextResponse.json(savingsGoal, { status: 201 })
  } catch (error) {
    console.error('Error creating savings goal:', error)
    return NextResponse.json({ error: 'Failed to create savings goal' }, { status: 500 })
  }
}