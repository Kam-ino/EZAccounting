"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

interface ExpenseData {
  category: string
  amount: number
  color: string
  count: number
}

interface ChartData {
  name: string
  value: number
  color: string
}

export function ExpenseChart() {
  const [chartType, setChartType] = useState<'bar' | 'pie'>('bar')
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month')
  const [expenseData, setExpenseData] = useState<ExpenseData[]>([])
  const [chartData, setChartData] = useState<ChartData[]>([])

  const categoryColors = {
    'Food': '#ef4444',
    'Transport': '#f97316',
    'Drinks': '#eab308',
    'Shopping': '#22c55e',
    'Entertainment': '#06b6d4',
    'Bills': '#3b82f6',
    'Healthcare': '#8b5cf6',
    'Education': '#ec4899',
    'Other': '#6b7280'
  }

  useEffect(() => {
    // Mock data - will be replaced with API calls
    const mockExpenseData: ExpenseData[] = [
      { category: 'Food', amount: 850, color: categoryColors['Food'], count: 25 },
      { category: 'Transport', amount: 320, color: categoryColors['Transport'], count: 15 },
      { category: 'Drinks', amount: 180, color: categoryColors['Drinks'], count: 30 },
      { category: 'Shopping', amount: 450, color: categoryColors['Shopping'], count: 8 },
      { category: 'Entertainment', amount: 280, color: categoryColors['Entertainment'], count: 12 },
      { category: 'Bills', amount: 1200, color: categoryColors['Bills'], count: 6 },
      { category: 'Healthcare', amount: 150, color: categoryColors['Healthcare'], count: 3 },
      { category: 'Education', amount: 200, color: categoryColors['Education'], count: 2 },
    ]
    setExpenseData(mockExpenseData)
    
    const formattedChartData = mockExpenseData.map(item => ({
      name: item.category,
      value: item.amount,
      color: item.color
    }))
    setChartData(formattedChartData)
  }, [timeRange])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const totalExpenses = expenseData.reduce((sum, item) => sum + item.amount, 0)
  const averageTransaction = totalExpenses / expenseData.reduce((sum, item) => sum + item.count, 0)

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-semibold">{data.name || label}</p>
          <p className="text-sm text-gray-600">
            Amount: {formatCurrency(data.value || payload[0].value)}
          </p>
          {data.count && (
            <p className="text-sm text-gray-600">
              Transactions: {data.count}
            </p>
          )}
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Select value={chartType} onValueChange={(value: 'bar' | 'pie') => setChartType(value)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Chart type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="bar">Bar Chart</SelectItem>
            <SelectItem value="pie">Pie Chart</SelectItem>
          </SelectContent>
        </Select>
        
        <Select value={timeRange} onValueChange={(value: 'week' | 'month' | 'year') => setTimeRange(value)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Time range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">
            {formatCurrency(totalExpenses)}
          </div>
          <div className="text-sm text-gray-600">Total Expenses</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {formatCurrency(averageTransaction)}
          </div>
          <div className="text-sm text-gray-600">Avg per Transaction</div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64">
        {chartType === 'bar' ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                tick={{ fontSize: 12 }}
                interval={0}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Category Breakdown */}
      <div className="space-y-2">
        <h3 className="font-semibold text-sm">Category Breakdown</h3>
        <div className="space-y-2 max-h-32 overflow-y-auto">
          {expenseData
            .sort((a, b) => b.amount - a.amount)
            .map((item) => {
              const percentage = totalExpenses > 0 ? (item.amount / totalExpenses) * 100 : 0
              return (
                <div key={item.category} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.category}</span>
                    <Badge variant="outline" className="text-xs">
                      {item.count} transactions
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{formatCurrency(item.amount)}</span>
                    <span className="text-gray-500">({percentage.toFixed(1)}%)</span>
                  </div>
                </div>
              )
            })}
        </div>
      </div>
    </div>
  )
}