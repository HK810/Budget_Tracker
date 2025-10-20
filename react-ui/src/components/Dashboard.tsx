import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { api } from '../services/api'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C']

export function Dashboard() {
  const [summary, setSummary] = useState<any>({})
  const [budgetStatus, setBudgetStatus] = useState<any>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [summaryData, budgetData] = await Promise.all([
        api.getSummary(),
        api.getBudgetStatus()
      ])
      setSummary(summaryData)
      setBudgetStatus(budgetData)
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="card text-center">
        <h3>Loading dashboard...</h3>
      </div>
    )
  }

  // Prepare data for charts
  const expenseData = Object.entries(summary)
    .filter(([_, data]: [string, any]) => data.expense > 0)
    .map(([categoryId, data]: [string, any]) => ({
      name: data.name,
      value: data.expense
    }))

  const incomeData = Object.entries(summary)
    .filter(([_, data]: [string, any]) => data.income > 0)
    .map(([categoryId, data]: [string, any]) => ({
      name: data.name,
      value: data.income
    }))

  const budgetData = Object.entries(budgetStatus).map(([categoryId, data]: [string, any]) => ({
    name: data.name,
    budget: data.budget,
    spent: data.spent,
    remaining: data.remaining
  }))

  return (
    <div className="grid grid-2">
      <div className="card">
        <h3 className="mb-2">Expense Breakdown</h3>
        {expenseData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={expenseData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {expenseData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-muted">No expense data available</p>
        )}
      </div>

      <div className="card">
        <h3 className="mb-2">Income Breakdown</h3>
        {incomeData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={incomeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {incomeData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-muted">No income data available</p>
        )}
      </div>

      {budgetData.length > 0 && (
        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3 className="mb-2">Budget Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={budgetData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value, name) => [`$${value}`, name === 'budget' ? 'Budget' : name === 'spent' ? 'Spent' : 'Remaining']} />
              <Bar dataKey="budget" fill="#8884d8" name="budget" />
              <Bar dataKey="spent" fill="#82ca9d" name="spent" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <h3 className="mb-2">Budget Details</h3>
        {Object.keys(budgetStatus).length > 0 ? (
          <div className="grid grid-3">
            {Object.entries(budgetStatus).map(([categoryId, data]: [string, any]) => (
              <div key={categoryId} className="card">
                <h4>{data.name}</h4>
                <p>Budget: ${data.budget.toFixed(2)}</p>
                <p>Spent: ${data.spent.toFixed(2)}</p>
                <p className={data.remaining >= 0 ? 'text-success' : 'text-danger'}>
                  Remaining: ${data.remaining.toFixed(2)}
                </p>
                <p>Usage: {data.percentage_used.toFixed(1)}%</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted">No budgets set. Go to the Budgets tab to set up budgets.</p>
        )}
      </div>
    </div>
  )
}