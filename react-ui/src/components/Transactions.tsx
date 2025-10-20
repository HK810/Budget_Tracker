import { useState, useEffect } from 'react'
import { api } from '../services/api'
import { format } from 'date-fns'

export function Transactions({ onTransactionUpdate }: { onTransactionUpdate: () => void }) {
  const [transactions, setTransactions] = useState<any[]>([])
  const [categories, setCategories] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState({
    amount: '',
    description: '',
    category_id: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [transactionsData, categoriesData] = await Promise.all([
        api.getTransactions(),
        api.getCategories()
      ])
      setTransactions(transactionsData)
      setCategories(categoriesData)
    } catch (error) {
      console.error('Failed to load transactions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this transaction?')) return

    try {
      await api.deleteTransaction(id)
      setTransactions(prev => prev.filter(t => t.id !== id))
      onTransactionUpdate()
    } catch (error) {
      console.error('Failed to delete transaction:', error)
    }
  }

  const handleEdit = (transaction: any) => {
    setEditingId(transaction.id)
    setEditForm({
      amount: transaction.amount.toString(),
      description: transaction.description || '',
      category_id: transaction.category_id
    })
  }

  const handleSaveEdit = async (id: number) => {
    try {
      await api.updateTransaction(id, {
        amount: parseFloat(editForm.amount),
        description: editForm.description,
        category_id: editForm.category_id
      })
      
      setTransactions(prev => prev.map(t => 
        t.id === id 
          ? { ...t, amount: parseFloat(editForm.amount), description: editForm.description, category_id: editForm.category_id }
          : t
      ))
      
      setEditingId(null)
      onTransactionUpdate()
    } catch (error) {
      console.error('Failed to update transaction:', error)
    }
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditForm({ amount: '', description: '', category_id: '' })
  }

  const getCategoryName = (categoryId: string) => {
    for (const type of Object.values(categories)) {
      const category = (type as any[]).find((cat: any) => cat.id === categoryId)
      if (category) return category.name
    }
    return 'Unknown'
  }

  if (loading) {
    return (
      <div className="card text-center">
        <h3>Loading transactions...</h3>
      </div>
    )
  }

  return (
    <div className="card">
      <h2 className="mb-3">Transactions</h2>
      
      {transactions.length === 0 ? (
        <p className="text-muted">No transactions found. Add your first transaction!</p>
      ) : (
        <div className="table-responsive">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e1e1e1' }}>
                <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Type</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Category</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Description</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Amount</th>
                <th style={{ padding: '12px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id} style={{ borderBottom: '1px solid #e1e1e1' }}>
                  <td style={{ padding: '12px' }}>
                    {format(new Date(transaction.date), 'MMM dd, yyyy')}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span className={`badge ${transaction.type === 'income' ? 'text-success' : 'text-danger'}`}>
                      {transaction.type === 'income' ? '📈 Income' : '📉 Expense'}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    {editingId === transaction.id ? (
                      <select
                        className="form-select"
                        value={editForm.category_id}
                        onChange={(e) => setEditForm(prev => ({ ...prev, category_id: e.target.value }))}
                        style={{ width: '150px' }}
                      >
                        {Object.entries(categories).map(([type, cats]: [string, any]) => (
                          <optgroup key={type} label={type}>
                            {cats.map((cat: any) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.name}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    ) : (
                      getCategoryName(transaction.category_id)
                    )}
                  </td>
                  <td style={{ padding: '12px' }}>
                    {editingId === transaction.id ? (
                      <input
                        type="text"
                        className="form-control"
                        value={editForm.description}
                        onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                        style={{ width: '200px' }}
                      />
                    ) : (
                      transaction.description || '—'
                    )}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right' }}>
                    {editingId === transaction.id ? (
                      <input
                        type="number"
                        step="0.01"
                        className="form-control"
                        value={editForm.amount}
                        onChange={(e) => setEditForm(prev => ({ ...prev, amount: e.target.value }))}
                        style={{ width: '100px' }}
                      />
                    ) : (
                      <span className={transaction.type === 'income' ? 'text-success' : 'text-danger'}>
                        {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    {editingId === transaction.id ? (
                      <div className="d-flex gap-2 justify-content-center">
                        <button
                          className="btn btn-success"
                          onClick={() => handleSaveEdit(transaction.id)}
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                        >
                          Save
                        </button>
                        <button
                          className="btn btn-secondary"
                          onClick={handleCancelEdit}
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="d-flex gap-2 justify-content-center">
                        <button
                          className="btn btn-secondary"
                          onClick={() => handleEdit(transaction)}
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(transaction.id)}
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}