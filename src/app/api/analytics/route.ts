import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const timeRange = searchParams.get('timeRange') || 'month'
    const type = searchParams.get('type') || 'expenses'

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const now = new Date()
    let startDate = new Date()

    switch (timeRange) {
      case 'week':
        const dayOfWeek = now.getDay()
        startDate.setDate(now.getDate() - dayOfWeek)
        break
      case 'month':
        startDate.setDate(1)
        break
      case 'year':
        startDate.setMonth(0, 1)
        break
    }

    startDate.setHours(0, 0, 0, 0)

    if (type === 'expenses') {
      // Get expense trends by category
      const expenses = await db.transaction.findMany({
        where: {
          userId,
          type: 'EXPENSE',
          date: {
            gte: startDate,
            lte: now
          }
        },
        include: {
          category: true
        }
      })

      // Group by category
      const categoryTotals = expenses.reduce((acc, expense) => {
        const categoryName = expense.category?.name || 'Uncategorized'
        const categoryColor = expense.category?.color || '#6b7280'
        
        if (!acc[categoryName]) {
          acc[categoryName] = {
            category: categoryName,
            amount: 0,
            color: categoryColor,
            count: 0
          }
        }
        
        acc[categoryName].amount += Math.abs(expense.amount)
        acc[categoryName].count += 1
        
        return acc
      }, {} as Record<string, any>)

      const categoryData = Object.values(categoryTotals)

      // Get daily/weekly/monthly trends
      const trends = await getExpenseTrends(userId, startDate, now, timeRange)

      return NextResponse.json({
        categories: categoryData,
        trends,
        summary: {
          totalExpenses: categoryData.reduce((sum, cat: any) => sum + cat.amount, 0),
          totalTransactions: expenses.length,
          averageTransaction: expenses.length > 0 ? 
            categoryData.reduce((sum, cat: any) => sum + cat.amount, 0) / expenses.length : 0
        }
      })
    } else {
      // Get income vs expenses comparison
      const transactions = await db.transaction.findMany({
        where: {
          userId,
          date: {
            gte: startDate,
            lte: now
          }
        }
      })

      const income = transactions
        .filter(t => t.type === 'INCOME')
        .reduce((sum, t) => sum + t.amount, 0)

      const expenses = transactions
        .filter(t => t.type === 'EXPENSE')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0)

      return NextResponse.json({
        income,
        expenses,
        balance: income - expenses,
        transactionCount: transactions.length
      })
    }
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}

async function getExpenseTrends(userId: string, startDate: Date, endDate: Date, timeRange: string) {
  let dateFormat: string
  let groupBy: string

  switch (timeRange) {
    case 'week':
      dateFormat = '%Y-%m-%d' // Daily
      groupBy = 'day'
      break
    case 'month':
      dateFormat = '%Y-%m-%d' // Daily
      groupBy = 'day'
      break
    case 'year':
      dateFormat = '%Y-%m' // Monthly
      groupBy = 'month'
      break
    default:
      dateFormat = '%Y-%m-%d'
      groupBy = 'day'
  }

  // This is a simplified version - in a real app, you might want to use raw SQL for date grouping
  const transactions = await db.transaction.findMany({
    where: {
      userId,
      type: 'EXPENSE',
      date: {
        gte: startDate,
        lte: endDate
      }
    },
    orderBy: {
      date: 'asc'
    }
  })

  // Group transactions by date period
  const trends = transactions.reduce((acc, transaction) => {
    const date = new Date(transaction.date)
    let key: string

    if (groupBy === 'day') {
      key = date.toISOString().split('T')[0]
    } else {
      key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    }

    if (!acc[key]) {
      acc[key] = {
        date: key,
        amount: 0,
        count: 0
      }
    }

    acc[key].amount += Math.abs(transaction.amount)
    acc[key].count += 1

    return acc
  }, {} as Record<string, any>)

  return Object.values(trends)
}