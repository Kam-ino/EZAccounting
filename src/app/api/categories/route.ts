import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const type = searchParams.get('type')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    let whereClause: any = { userId }

    if (type && (type === 'INCOME' || type === 'EXPENSE')) {
      whereClause.type = type
    }

    const categories = await db.category.findMany({
      where: whereClause,
      orderBy: {
        name: 'asc'
      }
    })

    return NextResponse.json(categories)
  } catch (error) {
    console.error('Error fetching categories:', error)
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, type, color, icon, userId } = body

    if (!name || !type || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if category with same name already exists for this user
    const existingCategory = await db.category.findFirst({
      where: {
        name,
        userId
      }
    })

    if (existingCategory) {
      return NextResponse.json({ error: 'Category with this name already exists' }, { status: 400 })
    }

    const category = await db.category.create({
      data: {
        name,
        type,
        color: color || '#6366f1',
        icon,
        userId
      }
    })

    // Create sync record
    await db.syncRecord.create({
      data: {
        userId,
        entityType: 'Category',
        entityId: category.id,
        action: 'CREATE',
        data: JSON.stringify(category)
      }
    })

    return NextResponse.json(category, { status: 201 })
  } catch (error) {
    console.error('Error creating category:', error)
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 })
  }
}