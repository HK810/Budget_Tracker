import { useState, useEffect } from 'react'
import { api } from '../services/api'

type TransactionType = 'expense' | 'income'

export function AddTransaction({ onTransactionAdded }: { onTransactionAdded: () => void }) {
  const [formData, setFormData] = useState({
    amount: '',
    type: 'expense' as TransactionType,
    category_id: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  })
  const [categories, setCategories] = useState<any>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadCategories()
  }, [])

  useEffect(() => {
    // Reset category when type changes
    setFormData(prev => ({ ...prev, category_id: '' }))
  }, [formData.type])

  const loadCategories = async () => {
    try {
      const data = await api.getCategories()
      setCategories(data)
    } catch (error) {
      console.error('Failed to load categories:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await api.addTransaction({
        amount: parseFloat(formData.amount),
        type: formData.type,
        category_id: formData.category_id,
        description: formData.description,
        date: formData.date ? `${formData.date}T00:00:00` : undefined
      })

      // Reset form
      setFormData({
        amount: '',
        type: 'expense',
        category_id: '',
        description: '',
        date: new Date().toISOString().split('T')[0]
      })

      onTransactionAdded()
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const availableCategories = categories[formData.type] || []

  return (
    <div className="card">
      <h2 className="mb-3">Add Transaction</h2>
      
      {error && (
        <div className="alert alert-danger mb-3" style={{ background: '#f8d7da', color: '#721c24', padding: '12px', borderRadius: '8px', border: '1px solid #f5c6cb' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-2">
          <div className="form-group">
            <label className="form-label">Amount ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              className="form-control"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Type</label>
            <select
              className="form-select"
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              name="category_id"
              value={formData.category_id}
              onChange={handleChange}
              required
            >
              <option value="">Select a category</option>
              {availableCategories.map((category: any) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-control"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="form-control"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            placeholder="Optional description..."
          />
        </div>

        <div className="d-flex gap-2">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Adding...' : 'Add Transaction'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setFormData({
                amount: '',
                type: 'expense',
                category_id: '',
                description: '',
                date: new Date().toISOString().split('T')[0]
              })
              setError('')
            }}
          >
            Clear
          </button>
        </div>
      </form>
    </div>
  )
}