const API_BASE = '/api'

export const api = {
  async getTransactions() {
    const response = await fetch(`${API_BASE}/transactions`)
    if (!response.ok) throw new Error('Failed to fetch transactions')
    return response.json()
  },

  async addTransaction(transaction: {
    amount: number
    type: 'expense' | 'income'
    category_id: string
    description?: string
    date?: string
  }) {
    const response = await fetch(`${API_BASE}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(transaction)
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to add transaction')
    }
    return response.json()
  },

  async updateTransaction(id: number, updates: any) {
    const response = await fetch(`${API_BASE}/transactions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to update transaction')
    }
    return response.json()
  },

  async deleteTransaction(id: number) {
    const response = await fetch(`${API_BASE}/transactions/${id}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Failed to delete transaction')
    return response.json()
  },

  async getCategories() {
    const response = await fetch(`${API_BASE}/categories`)
    if (!response.ok) throw new Error('Failed to fetch categories')
    return response.json()
  },

  async getBalance() {
    const response = await fetch(`${API_BASE}/balance`)
    if (!response.ok) throw new Error('Failed to fetch balance')
    return response.json()
  },

  async getSummary() {
    const response = await fetch(`${API_BASE}/summary`)
    if (!response.ok) throw new Error('Failed to fetch summary')
    return response.json()
  },

  async getBudgets() {
    const response = await fetch(`${API_BASE}/budgets`)
    if (!response.ok) throw new Error('Failed to fetch budgets')
    return response.json()
  },

  async setBudget(categoryId: string, amount: number, period = 'monthly') {
    const response = await fetch(`${API_BASE}/budgets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category_id: categoryId, amount, period })
    })
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to set budget')
    }
    return response.json()
  },

  async getBudgetStatus() {
    const response = await fetch(`${API_BASE}/budget-status`)
    if (!response.ok) throw new Error('Failed to fetch budget status')
    return response.json()
  }
}