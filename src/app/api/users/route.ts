import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const user = await db.user.findUnique({
      where: { email }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error('Error fetching user:', error)
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, name } = body

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json(existingUser)
    }

    // Create new user
    const user = await db.user.create({
      data: {
        email,
        name: name || null
      }
    })

    // Create default categories for the user
    const defaultCategories = [
      { name: 'Food', type: 'EXPENSE', color: '#ef4444' },
      { name: 'Transport', type: 'EXPENSE', color: '#f97316' },
      { name: 'Drinks', type: 'EXPENSE', color: '#eab308' },
      { name: 'Shopping', type: 'EXPENSE', color: '#22c55e' },
      { name: 'Entertainment', type: 'EXPENSE', color: '#06b6d4' },
      { name: 'Bills', type: 'EXPENSE', color: '#3b82f6' },
      { name: 'Healthcare', type: 'EXPENSE', color: '#8b5cf6' },
      { name: 'Education', type: 'EXPENSE', color: '#ec4899' },
      { name: 'Salary', type: 'INCOME', color: '#10b981' },
      { name: 'Freelance', type: 'INCOME', color: '#14b8a6' },
      { name: 'Investment', type: 'INCOME', color: '#0ea5e9' },
      { name: 'Other Income', type: 'INCOME', color: '#6366f1' },
    ]

    await db.category.createMany({
      data: defaultCategories.map(category => ({
        ...category,
        userId: user.id
      }))
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    console.error('Error creating user:', error)
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
  }
}