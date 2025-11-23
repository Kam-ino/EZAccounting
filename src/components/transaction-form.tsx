"use client"

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

interface Transaction {
  id?: string
  amount: number
  description: string
  date: Date
  type: 'INCOME' | 'EXPENSE'
  categoryId?: string
  category?: string
}

interface TransactionFormProps {
  onClose: () => void
  onSubmit: (transaction: Transaction) => void
  transaction?: Transaction
}

const defaultCategories = [
  { id: '1', name: 'Food', type: 'EXPENSE' },
  { id: '2', name: 'Transport', type: 'EXPENSE' },
  { id: '3', name: 'Drinks', type: 'EXPENSE' },
  { id: '4', name: 'Shopping', type: 'EXPENSE' },
  { id: '5', name: 'Entertainment', type: 'EXPENSE' },
  { id: '6', name: 'Bills', type: 'EXPENSE' },
  { id: '7', name: 'Salary', type: 'INCOME' },
  { id: '8', name: 'Freelance', type: 'INCOME' },
  { id: '9', name: 'Investment', type: 'INCOME' },
  { id: '10', name: 'Other Income', type: 'INCOME' },
]

export function TransactionForm({ onClose, onSubmit, transaction }: TransactionFormProps) {
  const [formData, setFormData] = useState<Transaction>({
    amount: transaction?.amount || 0,
    description: transaction?.description || '',
    date: transaction?.date || new Date(),
    type: transaction?.type || 'EXPENSE',
    categoryId: transaction?.categoryId || '',
    category: transaction?.category || '',
  })

  const [calendarOpen, setCalendarOpen] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const filteredCategories = defaultCategories.filter(cat => cat.type === formData.type)

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {transaction ? 'Edit Transaction' : 'Add New Transaction'}
          </DialogTitle>
          <DialogDescription>
            {transaction ? 'Update your transaction details.' : 'Enter the details of your transaction.'}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value: 'INCOME' | 'EXPENSE') => {
                  setFormData(prev => ({ ...prev, type: value, categoryId: '', category: '' }))
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INCOME">Income</SelectItem>
                  <SelectItem value="EXPENSE">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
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
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Enter description"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select
              value={formData.categoryId || formData.category}
              onValueChange={(value) => {
                const selectedCategory = defaultCategories.find(cat => cat.id === value || cat.name === value)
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
                {filteredCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Date</Label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !formData.date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {formData.date ? format(formData.date, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={formData.date}
                  onSelect={(date) => {
                    if (date) {
                      setFormData(prev => ({ ...prev, date }))
                      setCalendarOpen(false)
                    }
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
              {transaction ? 'Update' : 'Add'} Transaction
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}