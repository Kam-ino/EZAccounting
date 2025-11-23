"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Target, AlertTriangle, CheckCircle } from 'lucide-react'

interface Budget {
  id: string
  name: string
  amount: number
  spent: number
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'
  category: string
  categoryId?: string
}

interface BudgetFormData {
  name: string
  amount: number
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'
  category: string
  categoryId?: string
}

export function BudgetOverview() {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [showBudgetForm, setShowBudgetForm] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)

  useEffect(() => {
    // Mock data - will be replaced with API calls
    const mockBudgets: Budget[] = [
      { id: '1', name: 'Monthly Food Budget', amount: 500, spent: 320, period: 'MONTHLY', category: 'Food' },
      { id: '2', name: 'Weekly Transport', amount: 100, spent: 75, period: 'WEEKLY', category: 'Transport' },
      { id: '3', name: 'Monthly Entertainment', amount: 200, spent: 180, period: 'MONTHLY', category: 'Entertainment' },
      { id: '4', name: 'Daily Coffee', amount: 10, spent: 8, period: 'DAILY', category: 'Drinks' },
    ]
    setBudgets(mockBudgets)
  }, [])

  const categories = [
    { id: '1', name: 'Food' },
    { id: '2', name: 'Transport' },
    { id: '3', name: 'Drinks' },
    { id: '4', name: 'Shopping' },
    { id: '5', name: 'Entertainment' },
    { id: '6', name: 'Bills' },
    { id: '7', name: 'Healthcare' },
    { id: '8', name: 'Education' },
  ]

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-red-500'
    if (percentage >= 80) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getStatusIcon = (percentage: number) => {
    if (percentage >= 100) return <AlertTriangle className="h-4 w-4 text-red-500" />
    if (percentage >= 80) return <AlertTriangle className="h-4 w-4 text-yellow-500" />
    return <CheckCircle className="h-4 w-4 text-green-500" />
  }

  const handleAddBudget = (budgetData: BudgetFormData) => {
    const newBudget: Budget = {
      id: Date.now().toString(),
      name: budgetData.name,
      amount: budgetData.amount,
      spent: 0,
      period: budgetData.period,
      category: budgetData.category,
      categoryId: budgetData.categoryId
    }
    setBudgets(prev => [...prev, newBudget])
  }

  const handleEditBudget = (budgetData: BudgetFormData) => {
    if (!editingBudget) return
    const updatedBudget: Budget = {
      ...editingBudget,
      name: budgetData.name,
      amount: budgetData.amount,
      period: budgetData.period,
      category: budgetData.category,
      categoryId: budgetData.categoryId
    }
    setBudgets(prev => prev.map(b => b.id === updatedBudget.id ? updatedBudget : b))
    setEditingBudget(null)
  }

  const handleDeleteBudget = (id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id))
  }

  const totalBudgeted = budgets.reduce((sum, budget) => sum + budget.amount, 0)
  const totalSpent = budgets.reduce((sum, budget) => sum + budget.spent, 0)
  const totalRemaining = totalBudgeted - totalSpent

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Budgeted</CardTitle>
            <Target className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(totalBudgeted)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <div className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(totalSpent)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Remaining</CardTitle>
            <div className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalRemaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(totalRemaining)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Budget List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle>Budgets</CardTitle>
              <CardDescription>Track your spending limits and goals</CardDescription>
            </div>
            <Button 
              onClick={() => setShowBudgetForm(true)}
              className="w-full sm:w-auto"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Budget
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {budgets.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No budgets created yet
              </div>
            ) : (
              budgets.map((budget) => {
                const percentage = (budget.spent / budget.amount) * 100
                const remaining = budget.amount - budget.spent
                
                return (
                  <div key={budget.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">{budget.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">{budget.category}</Badge>
                          <Badge variant="secondary">{budget.period}</Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          {formatCurrency(budget.spent)} / {formatCurrency(budget.amount)}
                        </div>
                        <div className={`text-sm ${remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {remaining >= 0 ? 'Remaining' : 'Over'}: {formatCurrency(Math.abs(remaining))}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(percentage)}
                          <span>{percentage.toFixed(1)}% used</span>
                        </div>
                        <span className="text-muted-foreground">
                          {formatCurrency(remaining)} {remaining >= 0 ? 'left' : 'over'}
                        </span>
                      </div>
                      <Progress 
                        value={Math.min(percentage, 100)} 
                        className="h-2"
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Budget Form Dialog */}
      <BudgetFormDialog
        open={showBudgetForm || !!editingBudget}
        onClose={() => {
          setShowBudgetForm(false)
          setEditingBudget(null)
        }}
        onSubmit={editingBudget ? handleEditBudget : handleAddBudget}
        budget={editingBudget}
        categories={categories}
      />
    </div>
  )
}

interface BudgetFormDialogProps {
  open: boolean
  onClose: () => void
  onSubmit: (budget: BudgetFormData) => void
  budget?: Budget | null
  categories: { id: string; name: string }[]
}

function BudgetFormDialog({ open, onClose, onSubmit, budget, categories }: BudgetFormDialogProps) {
  const [formData, setFormData] = useState<BudgetFormData>({
    name: budget?.name || '',
    amount: budget?.amount || 0,
    period: budget?.period || 'MONTHLY',
    category: budget?.category || '',
    categoryId: budget?.categoryId || ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  if (!open) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {budget ? 'Edit Budget' : 'Add New Budget'}
          </DialogTitle>
          <DialogDescription>
            {budget ? 'Update your budget details.' : 'Create a new budget to track your spending.'}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Budget Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Monthly Food Budget"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Budget Amount</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
              placeholder="0.00"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="period">Period</Label>
              <Select
                value={formData.period}
                onValueChange={(value: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY') => 
                  setFormData(prev => ({ ...prev, period: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DAILY">Daily</SelectItem>
                  <SelectItem value="WEEKLY">Weekly</SelectItem>
                  <SelectItem value="MONTHLY">Monthly</SelectItem>
                  <SelectItem value="YEARLY">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.categoryId || formData.category}
                onValueChange={(value) => {
                  const selectedCategory = categories.find(cat => cat.id === value || cat.name === value)
                  setFormData(prev => ({ 
                    ...prev, 
                    categoryId: selectedCategory?.id || '',
                    category: selectedCategory?.name || value
                  }))
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {budget ? 'Update' : 'Add'} Budget
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}