"use client"

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { offlineStorage, syncManager } from '@/lib/offline-storage'

interface User {
  id: string
  email: string
  name?: string
  createdAt: string
  updatedAt: string
}

interface UserContextType {
  user: User | null
  loading: boolean
  login: (email: string, name?: string) => Promise<void>
  logout: () => void
  isOnline: boolean
}

const UserContext = createContext<UserContextType | undefined>(undefined)

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isOnline, setIsOnline] = useState(false)

  useEffect(() => {
    // Check online status
    const updateOnlineStatus = () => {
      setIsOnline(offlineStorage.isOnline())
    }
    
    updateOnlineStatus()
    window.addEventListener('online', updateOnlineStatus)
    window.addEventListener('offline', updateOnlineStatus)

    // Load user from local storage
    const userId = offlineStorage.getUserId()
    if (userId) {
      // Try to get user from API first, then fall back to local storage
      fetchUserFromAPI(userId).catch(() => {
        // If API fails, we'll work with offline data
        setLoading(false)
      })
    } else {
      setLoading(false)
    }

    return () => {
      window.removeEventListener('online', updateOnlineStatus)
      window.removeEventListener('offline', updateOnlineStatus)
    }
  }, [])

  const fetchUserFromAPI = async (userId: string) => {
    try {
      // Note: In a real app, you'd have an endpoint to get user by ID
      // For now, we'll work with the local storage user
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch user:', error)
      setLoading(false)
    }
  }

  const login = async (email: string, name?: string) => {
    setLoading(true)
    try {
      // Create or get user from API
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, name })
      })

      if (!response.ok) {
        throw new Error('Login failed')
      }

      const userData = await response.json()
      
      // Save user to state and local storage
      setUser(userData)
      offlineStorage.setUserId(userData.id)

      // Load initial data if online
      if (offlineStorage.isOnline()) {
        await loadInitialData(userData.id)
      }

      // Start sync manager
      syncManager.sync()
    } catch (error) {
      console.error('Login error:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const loadInitialData = async (userId: string) => {
    try {
      // Load categories
      const categoriesResponse = await fetch(`/api/categories?userId=${userId}`)
      if (categoriesResponse.ok) {
        const categories = await categoriesResponse.json()
        categories.forEach((category: any) => {
          offlineStorage.saveCategory({
            ...category,
            createdAt: category.createdAt.toISOString(),
            updatedAt: category.updatedAt.toISOString()
          })
        })
      }

      // Load transactions
      const transactionsResponse = await fetch(`/api/transactions?userId=${userId}`)
      if (transactionsResponse.ok) {
        const transactions = await transactionsResponse.json()
        transactions.forEach((transaction: any) => {
          offlineStorage.saveTransaction({
            ...transaction,
            date: transaction.date.toISOString(),
            createdAt: transaction.createdAt.toISOString(),
            updatedAt: transaction.updatedAt.toISOString()
          })
        })
      }

      // Load budgets
      const budgetsResponse = await fetch(`/api/budgets?userId=${userId}`)
      if (budgetsResponse.ok) {
        const budgets = await budgetsResponse.json()
        budgets.forEach((budget: any) => {
          offlineStorage.saveBudget({
            ...budget,
            createdAt: budget.createdAt.toISOString(),
            updatedAt: budget.updatedAt.toISOString()
          })
        })
      }

      // Load savings goals
      const savingsResponse = await fetch(`/api/savings-goals?userId=${userId}`)
      if (savingsResponse.ok) {
        const savings = await savingsResponse.json()
        savings.forEach((goal: any) => {
          offlineStorage.saveSavingsGoal({
            ...goal,
            targetDate: goal.targetDate ? goal.targetDate.toISOString() : undefined,
            createdAt: goal.createdAt.toISOString(),
            updatedAt: goal.updatedAt.toISOString()
          })
        })
      }
    } catch (error) {
      console.error('Failed to load initial data:', error)
    }
  }

  const logout = () => {
    setUser(null)
    offlineStorage.clearAllData()
    syncManager.stopAutoSync()
  }

  return (
    <UserContext.Provider value={{
      user,
      loading,
      login,
      logout,
      isOnline
    }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}