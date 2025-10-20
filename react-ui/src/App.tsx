import { useState, useEffect } from 'react'
import { Dashboard } from './components/Dashboard'
import { Transactions } from './components/Transactions'
import { Budgets } from './components/Budgets'
import { AddTransaction } from './components/AddTransaction'
import { api } from './services/api'

type Tab = 'dashboard' | 'transactions' | 'budgets' | 'add'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const [balance, setBalance] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadBalance()
  }, [])

  const loadBalance = async () => {
    try {
      const data = await api.getBalance()
      setBalance(data.balance)
    } catch (error) {
      console.error('Failed to load balance:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTransactionAdded = () => {
    loadBalance()
    setActiveTab('transactions')
  }

  if (loading) {
    return (
      <div className="container">
        <div className="card text-center">
          <h2>Loading Budget Tracker...</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <header className="card mb-3">
        <div className="d-flex justify-content-between align-items-center">
          <h1>💰 Budget Tracker</h1>
          <div className="d-flex gap-2">
            <button
              className={`btn ${activeTab === 'dashboard' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard
            </button>
            <button
              className={`btn ${activeTab === 'transactions' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('transactions')}
            >
              Transactions
            </button>
            <button
              className={`btn ${activeTab === 'budgets' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('budgets')}
            >
              Budgets
            </button>
            <button
              className={`btn ${activeTab === 'add' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('add')}
            >
              Add Transaction
            </button>
          </div>
        </div>
        <div className="mt-2">
          <h3 className={balance >= 0 ? 'text-success' : 'text-danger'}>
            Current Balance: ${balance.toFixed(2)}
          </h3>
        </div>
      </header>

      <main>
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'transactions' && <Transactions onTransactionUpdate={loadBalance} />}
        {activeTab === 'budgets' && <Budgets />}
        {activeTab === 'add' && <AddTransaction onTransactionAdded={handleTransactionAdded} />}
      </main>
    </div>
  )
}

export { App }