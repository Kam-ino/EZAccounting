// Offline storage utilities for the accounting app

export interface OfflineTransaction {
  id: string
  amount: number
  description: string
  date: string
  type: 'INCOME' | 'EXPENSE'
  categoryId?: string
  category?: string
  userId: string
  isSynced: boolean
  createdAt: string
  updatedAt: string
}

export interface OfflineCategory {
  id: string
  name: string
  type: 'INCOME' | 'EXPENSE'
  color: string
  icon?: string
  userId: string
  createdAt: string
  updatedAt: string
}

export interface OfflineBudget {
  id: string
  name: string
  amount: number
  period: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'
  categoryId?: string
  category?: string
  userId: string
  createdAt: string
  updatedAt: string
}

export interface OfflineSavingsGoal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  targetDate?: string
  userId: string
  createdAt: string
  updatedAt: string
}

export interface OfflineSyncRecord {
  id: string
  userId: string
  entityType: string
  entityId: string
  action: 'CREATE' | 'UPDATE' | 'DELETE'
  data: string
  syncedAt?: string
  createdAt: string
}

class OfflineStorage {
  private readonly STORAGE_KEYS = {
    TRANSACTIONS: 'accounting_transactions',
    CATEGORIES: 'accounting_categories',
    BUDGETS: 'accounting_budgets',
    SAVINGS_GOALS: 'accounting_savings_goals',
    SYNC_RECORDS: 'accounting_sync_records',
    USER_ID: 'accounting_user_id',
    LAST_SYNC: 'accounting_last_sync'
  }

  // User management
  getUserId(): string | null {
    return localStorage.getItem(this.STORAGE_KEYS.USER_ID)
  }

  setUserId(userId: string): void {
    localStorage.setItem(this.STORAGE_KEYS.USER_ID, userId)
  }

  // Transaction management
  getTransactions(): OfflineTransaction[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.TRANSACTIONS)
    return data ? JSON.parse(data) : []
  }

  saveTransaction(transaction: OfflineTransaction): void {
    const transactions = this.getTransactions()
    const existingIndex = transactions.findIndex(t => t.id === transaction.id)
    
    if (existingIndex >= 0) {
      transactions[existingIndex] = transaction
    } else {
      transactions.push(transaction)
    }
    
    localStorage.setItem(this.STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions))
    
    // Create sync record
    this.createSyncRecord({
      entityType: 'Transaction',
      entityId: transaction.id,
      action: existingIndex >= 0 ? 'UPDATE' : 'CREATE',
      data: JSON.stringify(transaction)
    })
  }

  deleteTransaction(transactionId: string): void {
    const transactions = this.getTransactions()
    const filteredTransactions = transactions.filter(t => t.id !== transactionId)
    localStorage.setItem(this.STORAGE_KEYS.TRANSACTIONS, JSON.stringify(filteredTransactions))
    
    // Create sync record
    this.createSyncRecord({
      entityType: 'Transaction',
      entityId: transactionId,
      action: 'DELETE',
      data: JSON.stringify({ id: transactionId })
    })
  }

  // Category management
  getCategories(): OfflineCategory[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.CATEGORIES)
    return data ? JSON.parse(data) : []
  }

  saveCategory(category: OfflineCategory): void {
    const categories = this.getCategories()
    const existingIndex = categories.findIndex(c => c.id === category.id)
    
    if (existingIndex >= 0) {
      categories[existingIndex] = category
    } else {
      categories.push(category)
    }
    
    localStorage.setItem(this.STORAGE_KEYS.CATEGORIES, JSON.stringify(categories))
    
    // Create sync record
    this.createSyncRecord({
      entityType: 'Category',
      entityId: category.id,
      action: existingIndex >= 0 ? 'UPDATE' : 'CREATE',
      data: JSON.stringify(category)
    })
  }

  deleteCategory(categoryId: string): void {
    const categories = this.getCategories()
    const filteredCategories = categories.filter(c => c.id !== categoryId)
    localStorage.setItem(this.STORAGE_KEYS.CATEGORIES, JSON.stringify(filteredCategories))
    
    // Create sync record
    this.createSyncRecord({
      entityType: 'Category',
      entityId: categoryId,
      action: 'DELETE',
      data: JSON.stringify({ id: categoryId })
    })
  }

  // Budget management
  getBudgets(): OfflineBudget[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.BUDGETS)
    return data ? JSON.parse(data) : []
  }

  saveBudget(budget: OfflineBudget): void {
    const budgets = this.getBudgets()
    const existingIndex = budgets.findIndex(b => b.id === budget.id)
    
    if (existingIndex >= 0) {
      budgets[existingIndex] = budget
    } else {
      budgets.push(budget)
    }
    
    localStorage.setItem(this.STORAGE_KEYS.BUDGETS, JSON.stringify(budgets))
    
    // Create sync record
    this.createSyncRecord({
      entityType: 'Budget',
      entityId: budget.id,
      action: existingIndex >= 0 ? 'UPDATE' : 'CREATE',
      data: JSON.stringify(budget)
    })
  }

  deleteBudget(budgetId: string): void {
    const budgets = this.getBudgets()
    const filteredBudgets = budgets.filter(b => b.id !== budgetId)
    localStorage.setItem(this.STORAGE_KEYS.BUDGETS, JSON.stringify(filteredBudgets))
    
    // Create sync record
    this.createSyncRecord({
      entityType: 'Budget',
      entityId: budgetId,
      action: 'DELETE',
      data: JSON.stringify({ id: budgetId })
    })
  }

  // Savings goal management
  getSavingsGoals(): OfflineSavingsGoal[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.SAVINGS_GOALS)
    return data ? JSON.parse(data) : []
  }

  saveSavingsGoal(goal: OfflineSavingsGoal): void {
    const goals = this.getSavingsGoals()
    const existingIndex = goals.findIndex(g => g.id === goal.id)
    
    if (existingIndex >= 0) {
      goals[existingIndex] = goal
    } else {
      goals.push(goal)
    }
    
    localStorage.setItem(this.STORAGE_KEYS.SAVINGS_GOALS, JSON.stringify(goals))
    
    // Create sync record
    this.createSyncRecord({
      entityType: 'SavingsGoal',
      entityId: goal.id,
      action: existingIndex >= 0 ? 'UPDATE' : 'CREATE',
      data: JSON.stringify(goal)
    })
  }

  deleteSavingsGoal(goalId: string): void {
    const goals = this.getSavingsGoals()
    const filteredGoals = goals.filter(g => g.id !== goalId)
    localStorage.setItem(this.STORAGE_KEYS.SAVINGS_GOALS, JSON.stringify(filteredGoals))
    
    // Create sync record
    this.createSyncRecord({
      entityType: 'SavingsGoal',
      entityId: goalId,
      action: 'DELETE',
      data: JSON.stringify({ id: goalId })
    })
  }

  // Sync record management
  getSyncRecords(): OfflineSyncRecord[] {
    const data = localStorage.getItem(this.STORAGE_KEYS.SYNC_RECORDS)
    return data ? JSON.parse(data) : []
  }

  private createSyncRecord(record: Omit<OfflineSyncRecord, 'id' | 'userId' | 'createdAt'>): void {
    const userId = this.getUserId()
    if (!userId) return

    const syncRecords = this.getSyncRecords()
    const newSyncRecord: OfflineSyncRecord = {
      id: Date.now().toString(),
      userId,
      ...record,
      createdAt: new Date().toISOString()
    }
    
    syncRecords.push(newSyncRecord)
    localStorage.setItem(this.STORAGE_KEYS.SYNC_RECORDS, JSON.stringify(syncRecords))
  }

  markSyncRecordsAsSynced(recordIds: string[]): void {
    const syncRecords = this.getSyncRecords()
    const updatedRecords = syncRecords.map(record => 
      recordIds.includes(record.id) 
        ? { ...record, syncedAt: new Date().toISOString() }
        : record
    )
    
    localStorage.setItem(this.STORAGE_KEYS.SYNC_RECORDS, JSON.stringify(updatedRecords))
  }

  getUnsyncedRecords(): OfflineSyncRecord[] {
    const syncRecords = this.getSyncRecords()
    return syncRecords.filter(record => !record.syncedAt)
  }

  // Sync management
  getLastSync(): string | null {
    return localStorage.getItem(this.STORAGE_KEYS.LAST_SYNC)
  }

  setLastSync(timestamp: string): void {
    localStorage.setItem(this.STORAGE_KEYS.LAST_SYNC, timestamp)
  }

  // Clear all data (for logout)
  clearAllData(): void {
    Object.values(this.STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key)
    })
  }

  // Check if online
  isOnline(): boolean {
    return typeof navigator !== 'undefined' && navigator.onLine
  }

  // Get data size (for debugging)
  getStorageSize(): { [key: string]: number } {
    const sizes: { [key: string]: number } = {}
    Object.entries(this.STORAGE_KEYS).forEach(([name, key]) => {
      const data = localStorage.getItem(key)
      sizes[name] = data ? data.length : 0
    })
    return sizes
  }
}

export const offlineStorage = new OfflineStorage()

// Sync manager for handling online/offline synchronization
export class SyncManager {
  private static instance: SyncManager
  private syncInProgress = false
  private syncInterval: NodeJS.Timeout | null = null

  private constructor() {
    this.setupEventListeners()
    this.startAutoSync()
  }

  static getInstance(): SyncManager {
    if (!SyncManager.instance) {
      SyncManager.instance = new SyncManager()
    }
    return SyncManager.instance
  }

  private setupEventListeners(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        console.log('App is online, starting sync...')
        this.sync()
      })

      window.addEventListener('offline', () => {
        console.log('App is offline')
      })
    }
  }

  private startAutoSync(): void {
    // Sync every 5 minutes when online
    this.syncInterval = setInterval(() => {
      if (offlineStorage.isOnline()) {
        this.sync()
      }
    }, 5 * 60 * 1000)
  }

  async sync(): Promise<void> {
    if (this.syncInProgress || !offlineStorage.isOnline()) {
      return
    }

    this.syncInProgress = true
    const userId = offlineStorage.getUserId()

    if (!userId) {
      this.syncInProgress = false
      return
    }

    try {
      const unsyncedRecords = offlineStorage.getUnsyncedRecords()
      
      if (unsyncedRecords.length === 0) {
        return
      }

      console.log(`Syncing ${unsyncedRecords.length} records...`)

      const response = await fetch('/api/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          records: unsyncedRecords
        })
      })

      if (!response.ok) {
        throw new Error('Sync failed')
      }

      const result = await response.json()
      const syncedRecordIds = result.results
        .filter((r: any) => r.status === 'synced')
        .map((r: any) => r.id)

      offlineStorage.markSyncRecordsAsSynced(syncedRecordIds)
      offlineStorage.setLastSync(new Date().toISOString())

      console.log(`Successfully synced ${syncedRecordIds.length} records`)
    } catch (error) {
      console.error('Sync failed:', error)
    } finally {
      this.syncInProgress = false
    }
  }

  stopAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
      this.syncInterval = null
    }
  }
}

export const syncManager = SyncManager.getInstance()