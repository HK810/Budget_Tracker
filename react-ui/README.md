# Budget Tracker React UI

A modern React-based budget tracking application with visualizations and budget management.

## Features

- 📊 **Dashboard** with expense/income breakdown charts
- 💰 **Transaction Management** - add, edit, delete transactions
- 📈 **Budget Tracking** - set monthly budgets and monitor spending
- 📱 **Responsive Design** - works on desktop and mobile
- 🎨 **Modern UI** - clean, intuitive interface

## Quick Start

### 1. Start the Python API Server

```bash
# From Budget_Tracker_Ui/react-ui
pip install -r requirements.txt
python api_server.py
```

The API server runs on `http://localhost:5002`

### 2. Start the React App

```bash
# From Budget_Tracker_Ui/react-ui (in a new terminal)
npm install
npm run dev
```

The React app runs on `http://localhost:5173`

## Usage

1. **Dashboard**: View spending breakdowns and budget status
2. **Add Transaction**: Record income or expenses with categories
3. **Transactions**: View, edit, or delete existing transactions
4. **Budgets**: Set monthly budgets and track spending against them

## Data

The app uses the existing `budget_data.json` file from the parent directory. All data is automatically saved and persisted.

## Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **Charts**: Recharts for data visualization
- **Backend**: Flask API server
- **Data**: JSON file storage (reuses existing BudgetTracker class)