import { useState, useEffect } from 'react'
import { api } from '../services/api'

export function Budgets() {
  const [categories, setCategories] = useState<any>({})
  const [budgets, setBudgets] = useState<any>({})
  const [budgetStatus, setBudgetStatus] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [newBudget, setNewBudget] = useState({
    category_id: '',
    amount: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [categoriesData, budgetsData, statusData] = await Promise.all([
        api.getCategories(),
        api.getBudgets(),
        api.getBudgetStatus()
      ])
      setCategories(categoriesData)
      setBudgets(budgetsData)
      setBudgetStatus(statusData)
    } catch (error) {
      console.error('Failed to load budget data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSetBudget = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      await api.setBudget(newBudget.category_id, parseFloat(newBudget.amount))
      setNewBudget({ category_id: '', amount: '' })
      loadData() // Reload to get updated data
    } catch (error: any) {
      console.error('Failed to set budget:', error)
      alert(error.message)
    }
  }

  const getCategoryName = (categoryId: string) => {
    for (const type of Object.values(categories)) {
      const category = (type as any[]).find((cat: any) => cat.id === categoryId)
      if (category) return category.name
    }
    return 'Unknown'
  }

  const getAllCategories = () => {
    const allCats: any[] = []
    Object.entries(categories).forEach(([type, cats]: [string, any]) => {
      cats.forEach((cat: any) => {
        allCats.push({ ...cat, type })
      })
    })
    return allCats
  }

  if (loading) {
    return (
      <div className="card text-center">
        <h3>Loading budgets...</h3>
      </div>
    )
  }

  return (
    <div className="grid grid-2">
      <div className="card">
        <h3 className="mb-3">Set Budget</h3>
        <form onSubmit={handleSetBudget}>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={newBudget.category_id}
              onChange={(e) => setNewBudget(prev => ({ ...prev, category_id: e.target.value }))}
              required
            >
              <option value="">Select a category</option>
              {getAllCategories().map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name} ({category.type})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Monthly Budget ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              className="form-control"
              value={newBudget.amount}
              onChange={(e) => setNewBudget(prev => ({ ...prev, amount: e.target.value }))}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Set Budget
          </button>
        </form>
      </div>

      <div className="card">
        <h3 className="mb-3">Current Budgets</h3>
        {Object.keys(budgets).length === 0 ? (
          <p className="text-muted">No budgets set. Set a budget above to get started.</p>
        ) : (
          <div className="grid grid-2">
            {Object.entries(budgets).map(([categoryId, budget]: [string, any]) => (
              <div key={categoryId} className="card">
                <h4>{getCategoryName(categoryId)}</h4>
                <p>Budget: ${budget.amount.toFixed(2)}/month</p>
                <p>Set: {new Date(budget.set_date).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {Object.keys(budgetStatus).length > 0 && (
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3 className="mb-3">Budget Status (Current Month)</h3>
          <div className="grid grid-3">
            {Object.entries(budgetStatus).map(([categoryId, data]: [string, any]) => (
              <div key={categoryId} className="card">
                <h4>{data.name}</h4>
                <div className="mb-2">
                  <div className="d-flex justify-content-between">
                    <span>Budget:</span>
                    <span>${data.budget.toFixed(2)}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span>Spent:</span>
                    <span>${data.spent.toFixed(2)}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span>Remaining:</span>
                    <span className={data.remaining >= 0 ? 'text-success' : 'text-danger'}>
                      ${data.remaining.toFixed(2)}
                    </span>
                  </div>
                </div>
                
                <div className="progress" style={{ height: '8px', backgroundColor: '#e9ecef', borderRadius: '4px', overflow: 'hidden' }}>
                  <div
                    className={`progress-bar ${data.percentage_used > 100 ? 'bg-danger' : data.percentage_used > 80 ? 'bg-warning' : 'bg-success'}`}
                    style={{
                      width: `${Math.min(data.percentage_used, 100)}%`,
                      height: '100%',
                      transition: 'width 0.3s ease'
                    }}
                  />
                </div>
                <small className="text-muted">
                  {data.percentage_used.toFixed(1)}% used
                </small>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}