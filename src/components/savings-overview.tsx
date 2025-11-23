"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon, Plus, PiggyBank, Target, TrendingUp } from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

interface SavingsGoal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  targetDate?: string
  createdAt: string
}

interface SavingsFormData {
  name: string
  targetAmount: number
  currentAmount: number
  targetDate?: Date
}

export function SavingsOverview() {
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([])
  const [showSavingsForm, setShowSavingsForm] = useState(false)
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null)

  useEffect(() => {
    // Mock data - will be replaced with API calls
    const mockSavingsGoals: SavingsGoal[] = [
      { 
        id: '1', 
        name: 'Emergency Fund', 
        targetAmount: 10000, 
        currentAmount: 6500, 
        targetDate: '2024-12-31',
        createdAt: '2024-01-01'
      },
      { 
        id: '2', 
        name: 'Vacation Fund', 
        targetAmount: 3000, 
        currentAmount: 1200, 
        targetDate: '2024-06-30',
        createdAt: '2024-01-15'
      },
      { 
        id: '3', 
        name: 'New Car', 
        targetAmount: 25000, 
        currentAmount: 8000, 
        targetDate: '2025-06-30',
        createdAt: '2024-01-01'
      },
      { 
        id: '4', 
        name: 'Home Down Payment', 
        targetAmount: 50000, 
        currentAmount: 15000, 
        targetDate: '2026-01-01',
        createdAt: '2024-01-01'
      },
    ]
    setSavingsGoals(mockSavingsGoals)
  }, [])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-green-500'
    if (percentage >= 75) return 'bg-blue-500'
    if (percentage >= 50) return 'bg-yellow-500'
    return 'bg-gray-400'
  }

  const getDaysRemaining = (targetDate?: string) => {
    if (!targetDate) return null
    const today = new Date()
    const target = new Date(targetDate)
    const diffTime = target.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const handleAddSavingsGoal = (goalData: SavingsFormData) => {
    const newGoal: SavingsGoal = {
      id: Date.now().toString(),
      name: goalData.name,
      targetAmount: goalData.targetAmount,
      currentAmount: goalData.currentAmount,
      targetDate: goalData.targetDate?.toISOString().split('T')[0],
      createdAt: new Date().toISOString().split('T')[0]
    }
    setSavingsGoals(prev => [...prev, newGoal])
  }

  const handleEditSavingsGoal = (goalData: SavingsFormData) => {
    if (!editingGoal) return
    const updatedGoal: SavingsGoal = {
      ...editingGoal,
      name: goalData.name,
      targetAmount: goalData.targetAmount,
      currentAmount: goalData.currentAmount,
      targetDate: goalData.targetDate?.toISOString().split('T')[0]
    }
    setSavingsGoals(prev => prev.map(g => g.id === updatedGoal.id ? updatedGoal : g))
    setEditingGoal(null)
  }

  const handleDeleteSavingsGoal = (id: string) => {
    setSavingsGoals(prev => prev.filter(g => g.id !== id))
  }

  const handleAddToSavings = (id: string, amount: number) => {
    setSavingsGoals(prev => 
      prev.map(goal => 
        goal.id === id 
          ? { ...goal, currentAmount: goal.currentAmount + amount }
          : goal
      )
    )
  }

  const totalTargetAmount = savingsGoals.reduce((sum, goal) => sum + goal.targetAmount, 0)
  const totalCurrentAmount = savingsGoals.reduce((sum, goal) => sum + goal.currentAmount, 0)
  const totalRemaining = totalTargetAmount - totalCurrentAmount
  const overallProgress = totalTargetAmount > 0 ? (totalCurrentAmount / totalTargetAmount) * 100 : 0

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Target</CardTitle>
            <Target className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(totalTargetAmount)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Saved</CardTitle>
            <PiggyBank className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(totalCurrentAmount)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {overallProgress.toFixed(1)}%
            </div>
            <Progress value={overallProgress} className="mt-2 h-2" />
          </CardContent>
        </Card>
      </div>

      {/* Savings Goals List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle>Savings Goals</CardTitle>
              <CardDescription>Track your progress towards financial goals</CardDescription>
            </div>
            <Button 
              onClick={() => setShowSavingsForm(true)}
              className="w-full sm:w-auto"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Goal
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {savingsGoals.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No savings goals created yet
              </div>
            ) : (
              savingsGoals.map((goal) => {
                const progress = (goal.currentAmount / goal.targetAmount) * 100
                const remaining = goal.targetAmount - goal.currentAmount
                const daysRemaining = getDaysRemaining(goal.targetDate)
                
                return (
                  <div key={goal.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">{goal.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">
                            {progress.toFixed(1)}% Complete
                          </Badge>
                          {daysRemaining !== null && (
                            <Badge variant={daysRemaining > 0 ? "secondary" : "destructive"}>
                              {daysRemaining > 0 ? `${daysRemaining} days left` : 'Overdue'}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                        </div>
                        <div className="text-sm text-green-600">
                          Remaining: {formatCurrency(remaining)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Progress 
                        value={Math.min(progress, 100)} 
                        className="h-2"
                      />
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">
                          {formatCurrency(remaining)} to go
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const amount = prompt('Enter amount to add to savings:')
                            if (amount && !isNaN(parseFloat(amount))) {
                              handleAddToSavings(goal.id, parseFloat(amount))
                            }
                          }}
                        >
                          Add Funds
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Savings Form Dialog */}
      <SavingsFormDialog
        open={showSavingsForm || !!editingGoal}
        onClose={() => {
          setShowSavingsForm(false)
          setEditingGoal(null)
        }}
        onSubmit={editingGoal ? handleEditSavingsGoal : handleAddSavingsGoal}
        goal={editingGoal}
      />
    </div>
  )
}

interface SavingsFormDialogProps {
  open: boolean
  onClose: () => void
  onSubmit: (goal: SavingsFormData) => void
  goal?: SavingsGoal | null
}

function SavingsFormDialog({ open, onClose, onSubmit, goal }: SavingsFormDialogProps) {
  const [formData, setFormData] = useState<SavingsFormData>({
    name: goal?.name || '',
    targetAmount: goal?.targetAmount || 0,
    currentAmount: goal?.currentAmount || 0,
    targetDate: goal?.targetDate ? new Date(goal.targetDate) : undefined
  })

  const [calendarOpen, setCalendarOpen] = useState(false)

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
            {goal ? 'Edit Savings Goal' : 'Add New Savings Goal'}
          </DialogTitle>
          <DialogDescription>
            {goal ? 'Update your savings goal details.' : 'Create a new savings goal to track your progress.'}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Goal Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Emergency Fund"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="targetAmount">Target Amount</Label>
              <Input
                id="targetAmount"
                type="number"
                step="0.01"
                value={formData.targetAmount}
                onChange={(e) => setFormData(prev => ({ ...prev, targetAmount: parseFloat(e.target.value) || 0 }))}
                placeholder="0.00"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="currentAmount">Current Amount</Label>
              <Input
                id="currentAmount"
                type="number"
                step="0.01"
                value={formData.currentAmount}
                onChange={(e) => setFormData(prev => ({ ...prev, currentAmount: parseFloat(e.target.value) || 0 }))}
                placeholder="0.00"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Target Date (Optional)</Label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !formData.targetDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {formData.targetDate ? format(formData.targetDate, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={formData.targetDate}
                  onSelect={(date) => {
                    setFormData(prev => ({ ...prev, targetDate: date }))
                    setCalendarOpen(false)
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {goal ? 'Update' : 'Add'} Goal
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}