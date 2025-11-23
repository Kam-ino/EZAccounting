import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    // Get unsynced records
    const unsyncedRecords = await db.syncRecord.findMany({
      where: {
        userId,
        syncedAt: null
      },
      orderBy: {
        createdAt: 'asc'
      }
    })

    return NextResponse.json(unsyncedRecords)
  } catch (error) {
    console.error('Error fetching sync records:', error)
    return NextResponse.json({ error: 'Failed to fetch sync records' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, records } = body

    if (!userId || !records || !Array.isArray(records)) {
      return NextResponse.json({ error: 'Invalid request data' }, { status: 400 })
    }

    const results = []

    for (const record of records) {
      try {
        const data = JSON.parse(record.data)
        
        switch (record.entityType) {
          case 'Transaction':
            await handleTransactionSync(record, data)
            break
          case 'Category':
            await handleCategorySync(record, data)
            break
          case 'Budget':
            await handleBudgetSync(record, data)
            break
          case 'SavingsGoal':
            await handleSavingsGoalSync(record, data)
            break
          default:
            console.warn(`Unknown entity type: ${record.entityType}`)
        }

        // Mark record as synced
        await db.syncRecord.update({
          where: { id: record.id },
          data: { syncedAt: new Date() }
        })

        results.push({ id: record.id, status: 'synced' })
      } catch (error) {
        console.error(`Error syncing record ${record.id}:`, error)
        results.push({ id: record.id, status: 'failed', error: error.message })
      }
    }

    return NextResponse.json({ results })
  } catch (error) {
    console.error('Error syncing records:', error)
    return NextResponse.json({ error: 'Failed to sync records' }, { status: 500 })
  }
}

async function handleTransactionSync(record: any, data: any) {
  switch (record.action) {
    case 'CREATE':
      await db.transaction.create({
        data: {
          ...data,
          date: new Date(data.date),
          createdAt: new Date(data.createdAt),
          updatedAt: new Date(data.updatedAt)
        }
      })
      break
    case 'UPDATE':
      await db.transaction.update({
        where: { id: record.entityId },
        data: {
          ...data,
          date: new Date(data.date),
          updatedAt: new Date(data.updatedAt)
        }
      })
      break
    case 'DELETE':
      await db.transaction.delete({
        where: { id: record.entityId }
      })
      break
  }
}

async function handleCategorySync(record: any, data: any) {
  switch (record.action) {
    case 'CREATE':
      await db.category.create({
        data: {
          ...data,
          createdAt: new Date(data.createdAt),
          updatedAt: new Date(data.updatedAt)
        }
      })
      break
    case 'UPDATE':
      await db.category.update({
        where: { id: record.entityId },
        data: {
          ...data,
          updatedAt: new Date(data.updatedAt)
        }
      })
      break
    case 'DELETE':
      await db.category.delete({
        where: { id: record.entityId }
      })
      break
  }
}

async function handleBudgetSync(record: any, data: any) {
  switch (record.action) {
    case 'CREATE':
      await db.budget.create({
        data: {
          ...data,
          createdAt: new Date(data.createdAt),
          updatedAt: new Date(data.updatedAt)
        }
      })
      break
    case 'UPDATE':
      await db.budget.update({
        where: { id: record.entityId },
        data: {
          ...data,
          updatedAt: new Date(data.updatedAt)
        }
      })
      break
    case 'DELETE':
      await db.budget.delete({
        where: { id: record.entityId }
      })
      break
  }
}

async function handleSavingsGoalSync(record: any, data: any) {
  switch (record.action) {
    case 'CREATE':
      await db.savingsGoal.create({
        data: {
          ...data,
          targetDate: data.targetDate ? new Date(data.targetDate) : null,
          createdAt: new Date(data.createdAt),
          updatedAt: new Date(data.updatedAt)
        }
      })
      break
    case 'UPDATE':
      await db.savingsGoal.update({
        where: { id: record.entityId },
        data: {
          ...data,
          targetDate: data.targetDate ? new Date(data.targetDate) : null,
          updatedAt: new Date(data.updatedAt)
        }
      })
      break
    case 'DELETE':
      await db.savingsGoal.delete({
        where: { id: record.entityId }
      })
      break
  }
}