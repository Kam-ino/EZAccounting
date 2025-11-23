import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const budgets = await db.budget.findMany({
      where: { userId },
      include: {
        category: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Calculate spent amount for each budget
    const budgetsWithSpent = await Promise.all(
      budgets.map(async (budget) => {
        const spent = await calculateSpentAmount(budget.id, budget.categoryId, budget.period, userId)
        return {
          ...budget,
          spent
        }
      })
    )

    return NextResponse.json(budgetsWithSpent)
  } catch (error) {
    console.error('Error fetching budgets:', error)
    return NextResponse.json({ error: 'Failed to fetch budgets' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, amount, period, categoryId, userId } = body

    if (!name || !amount || !period || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if budget with same name already exists for this user
    const existingBudget = await db.budget.findFirst({
      where: {
        name,
        userId
      }
    })

    if (existingBudget) {
      return NextResponse.json({ error: 'Budget with this name already exists' }, { status: 400 })
    }

    const budget = await db.budget.create({
      data: {
        name,
        amount: parseFloat(amount),
        period,
        categoryId,
        userId
      },
      include: {
        category: true
      }
    })

    // Create sync record
    await db.syncRecord.create({
      data: {
        userId,
        entityType: 'Budget',
        entityId: budget.id,
        action: 'CREATE',
        data: JSON.stringify(budget)
      }
    })

    return NextResponse.json(budget, { status: 201 })
  } catch (error) {
    console.error('Error creating budget:', error)
    return NextResponse.json({ error: 'Failed to create budget' }, { status: 500 })
  }
}

async function calculateSpentAmount(budgetId: string, categoryId: string | null, period: string, userId: string) {
  const now = new Date()
  let startDate = new Date()

  switch (period) {
    case 'DAILY':
      startDate.setHours(0, 0, 0, 0)
      break
    case 'WEEKLY':
      const dayOfWeek = now.getDay()
      startDate.setDate(now.getDate() - dayOfWeek)
      startDate.setHours(0, 0, 0, 0)
      break
    case 'MONTHLY':
      startDate.setDate(1)
      startDate.setHours(0, 0, 0, 0)
      break
    case 'YEARLY':
      startDate.setMonth(0, 1)
      startDate.setHours(0, 0, 0, 0)
      break
  }

  const whereClause: any = {
    userId,
    type: 'EXPENSE',
    date: {
      gte: startDate,
      lte: now
    }
  }

  if (categoryId) {
    whereClause.categoryId = categoryId
  }

  const transactions = await db.transaction.findMany({
    where: whereClause,
    select: {
      amount: true
    }
  })

  return transactions.reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0)
}