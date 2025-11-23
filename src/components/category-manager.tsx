"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Edit, Trash2, Tag } from 'lucide-react'
import { useUser } from '@/contexts/user-context'
import { offlineStorage } from '@/lib/offline-storage'

interface Category {
  id: string
  name: string
  type: 'INCOME' | 'EXPENSE'
  color: string
  icon?: string
  userId: string
  createdAt: string
  updatedAt: string
}

interface CategoryFormData {
  name: string
  type: 'INCOME' | 'EXPENSE'
  color: string
  icon?: string
}

const defaultColors = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', 
  '#3b82f6', '#8b5cf6', '#ec4899', '#6b7280', '#10b981'
]

export function CategoryManager() {
  const { user } = useUser()
  const [categories, setCategories] = useState<Category[]>([])
  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [filterType, setFilterType] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL')

  useEffect(() => {
    if (user) {
      loadCategories()
    }
  }, [user])

  const loadCategories = () => {
    const allCategories = offlineStorage.getCategories()
    setCategories(allCategories)
  }

  const filteredCategories = categories.filter(cat => 
    filterType === 'ALL' || cat.type === filterType
  )

  const handleAddCategory = (categoryData: CategoryFormData) => {
    if (!user) return

    const newCategory: Category = {
      id: Date.now().toString(),
      name: categoryData.name,
      type: categoryData.type,
      color: categoryData.color,
      icon: categoryData.icon,
      userId: user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    offlineStorage.saveCategory(newCategory)
    loadCategories()
  }

  const handleEditCategory = (categoryData: CategoryFormData) => {
    if (!editingCategory) return

    const updatedCategory: Category = {
      ...editingCategory,
      name: categoryData.name,
      type: categoryData.type,
      color: categoryData.color,
      icon: categoryData.icon,
      updatedAt: new Date().toISOString()
    }

    offlineStorage.saveCategory(updatedCategory)
    loadCategories()
    setEditingCategory(null)
  }

  const handleDeleteCategory = (categoryId: string) => {
    offlineStorage.deleteCategory(categoryId)
    loadCategories()
  }

  const incomeCategories = categories.filter(cat => cat.type === 'INCOME').length
  const expenseCategories = categories.filter(cat => cat.type === 'EXPENSE').length

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Categories</CardTitle>
            <Tag className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {categories.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Income Categories</CardTitle>
            <div className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {incomeCategories}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expense Categories</CardTitle>
            <div className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {expenseCategories}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Management */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle>Category Management</CardTitle>
              <CardDescription>Create and manage your transaction categories</CardDescription>
            </div>
            <Button 
              onClick={() => setShowCategoryForm(true)}
              className="w-full sm:w-auto"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Category
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filter */}
          <div className="mb-6">
            <Select value={filterType} onValueChange={(value: 'ALL' | 'INCOME' | 'EXPENSE') => setFilterType(value)}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Categories</SelectItem>
                <SelectItem value="INCOME">Income Categories</SelectItem>
                <SelectItem value="EXPENSE">Expense Categories</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Category List */}
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredCategories.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No categories found
              </div>
            ) : (
              filteredCategories.map((category) => (
                <div key={category.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex items-center space-x-4">
                    <div 
                      className="w-4 h-4 rounded-full" 
                      style={{ backgroundColor: category.color }}
                    />
                    <div>
                      <p className="font-medium">{category.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant={category.type === 'INCOME' ? 'default' : 'secondary'}>
                          {category.type}
                        </Badge>
                        {category.icon && (
                          <span className="text-sm text-gray-500">{category.icon}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingCategory(category)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteCategory(category.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Category Form Dialog */}
      <CategoryFormDialog
        open={showCategoryForm || !!editingCategory}
        onClose={() => {
          setShowCategoryForm(false)
          setEditingCategory(null)
        }}
        onSubmit={editingCategory ? handleEditCategory : handleAddCategory}
        category={editingCategory}
        defaultColors={defaultColors}
      />
    </div>
  )
}

interface CategoryFormDialogProps {
  open: boolean
  onClose: () => void
  onSubmit: (category: CategoryFormData) => void
  category?: Category | null
  defaultColors: string[]
}

function CategoryFormDialog({ open, onClose, onSubmit, category, defaultColors }: CategoryFormDialogProps) {
  const [formData, setFormData] = useState<CategoryFormData>({
    name: category?.name || '',
    type: category?.type || 'EXPENSE',
    color: category?.color || defaultColors[0],
    icon: category?.icon || ''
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
            {category ? 'Edit Category' : 'Add New Category'}
          </DialogTitle>
          <DialogDescription>
            {category ? 'Update your category details.' : 'Create a new category for your transactions.'}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Category Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Food, Transport, Salary"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select
              value={formData.type}
              onValueChange={(value: 'INCOME' | 'EXPENSE') => 
                setFormData(prev => ({ ...prev, type: value }))
              }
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
            <Label htmlFor="color">Color</Label>
            <div className="flex flex-wrap gap-2">
              {defaultColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`w-8 h-8 rounded-full border-2 ${
                    formData.color === color ? 'border-gray-800' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                  onClick={() => setFormData(prev => ({ ...prev, color }))}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="icon">Icon (Optional)</Label>
            <Input
              id="icon"
              value={formData.icon}
              onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
              placeholder="e.g., 🍔, 🚗, 💰"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {category ? 'Update' : 'Add'} Category
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}