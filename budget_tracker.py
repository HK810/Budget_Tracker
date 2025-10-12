#!/usr/bin/env python3

import json
import os
from datetime import datetime, date
from typing import List, Dict, Optional
from decimal import Decimal, getcontext

# Set precision for decimal calculations
getcontext().prec = 2

class BudgetTracker:
    def __init__(self, data_file: str = "budget_data.json"):
        self.data_file = data_file
        self.data = self.load_data()
        self.transactions = self.data.get('transactions', [])
        self.categories = self.data.get('categories', self.get_default_categories())
        self.budgets = self.data.get('budgets', {})
        self.next_transaction_id = self.get_next_transaction_id()

    def get_default_categories(self) -> List[Dict]:
        """Get default expense and income categories"""
        return {
            'expense': [
                {'name': 'Food & Dining', 'id': 'food'},
                {'name': 'Transportation', 'id': 'transport'},
                {'name': 'Shopping', 'id': 'shopping'},
                {'name': 'Entertainment', 'id': 'entertainment'},
                {'name': 'Bills & Utilities', 'id': 'bills'},
                {'name': 'Healthcare', 'id': 'healthcare'},
                {'name': 'Education', 'id': 'education'},
                {'name': 'Other', 'id': 'other'}
            ],
            'income': [
                {'name': 'Salary', 'id': 'salary'},
                {'name': 'Freelance', 'id': 'freelance'},
                {'name': 'Investment', 'id': 'investment'},
                {'name': 'Gift', 'id': 'gift'},
                {'name': 'Other', 'id': 'other'}
            ]
        }

    def load_data(self) -> Dict:
        """Load data from JSON file"""
        if os.path.exists(self.data_file):
            try:
                with open(self.data_file, 'r') as f:
                    return json.load(f)
            except (json.JSONDecodeError, FileNotFoundError):
                return {}
        return {}

    def save_data(self) -> None:
        """Save data to JSON file"""
        self.data = {
            'transactions': self.transactions,
            'categories': self.categories,
            'budgets': self.budgets
        }
        with open(self.data_file, 'w') as f:
            json.dump(self.data, f, indent=2, default=str)

    def get_next_transaction_id(self) -> int:
        """Get the next available transaction ID"""
        if not self.transactions:
            return 1
        return max(transaction['id'] for transaction in self.transactions) + 1

    def add_transaction(self, amount: float, transaction_type: str, category_id: str, 
                       description: str = "", date_str: str = None) -> Dict:
        """Add a new transaction"""
        if transaction_type not in ['expense', 'income']:
            raise ValueError("Transaction type must be 'expense' or 'income'")
        
        # Validate category
        if not self.validate_category(transaction_type, category_id):
            raise ValueError(f"Invalid category for {transaction_type}")
        
        transaction_date = date_str if date_str else datetime.now().isoformat()
        
        transaction = {
            'id': self.next_transaction_id,
            'amount': float(amount),
            'type': transaction_type,
            'category_id': category_id,
            'description': description,
            'date': transaction_date,
            'created_at': datetime.now().isoformat()
        }
        
        self.transactions.append(transaction)
        self.next_transaction_id += 1
        self.save_data()
        return transaction

    def validate_category(self, transaction_type: str, category_id: str) -> bool:
        """Validate if category exists for transaction type"""
        return any(cat['id'] == category_id for cat in self.categories[transaction_type])

    def update_transaction(self, transaction_id: int, **kwargs) -> Optional[Dict]:
        """Update an existing transaction"""
        for transaction in self.transactions:
            if transaction['id'] == transaction_id:
                for key, value in kwargs.items():
                    if key in transaction:
                        transaction[key] = value
                transaction['updated_at'] = datetime.now().isoformat()
                self.save_data()
                return transaction
        return None

    def delete_transaction(self, transaction_id: int) -> bool:
        """Delete a transaction"""
        for i, transaction in enumerate(self.transactions):
            if transaction['id'] == transaction_id:
                del self.transactions[i]
                self.save_data()
                return True
        return False

    def get_transaction(self, transaction_id: int) -> Optional[Dict]:
        """Get a specific transaction by ID"""
        for transaction in self.transactions:
            if transaction['id'] == transaction_id:
                return transaction
        return None

    def get_transactions_by_date_range(self, start_date: str, end_date: str) -> List[Dict]:
        """Get transactions within a date range"""
        start = datetime.fromisoformat(start_date)
        end = datetime.fromisoformat(end_date)
        
        return [t for t in self.transactions 
                if start <= datetime.fromisoformat(t['date']) <= end]

    def get_transactions_by_category(self, category_id: str) -> List[Dict]:
        """Get transactions by category"""
        return [t for t in self.transactions if t['category_id'] == category_id]

    def get_transactions_by_type(self, transaction_type: str) -> List[Dict]:
        """Get transactions by type (expense/income)"""
        return [t for t in self.transactions if t['type'] == transaction_type]

    def calculate_balance(self, start_date: str = None, end_date: str = None) -> float:
        """Calculate current balance"""
        transactions = self.transactions
        
        if start_date and end_date:
            transactions = self.get_transactions_by_date_range(start_date, end_date)
        
        income = sum(t['amount'] for t in transactions if t['type'] == 'income')
        expenses = sum(t['amount'] for t in transactions if t['type'] == 'expense')
        
        return income - expenses

    def get_category_summary(self, start_date: str = None, end_date: str = None) -> Dict:
        """Get spending summary by category"""
        transactions = self.transactions
        
        if start_date and end_date:
            transactions = self.get_transactions_by_date_range(start_date, end_date)
        
        summary = {}
        
        for transaction in transactions:
            category_id = transaction['category_id']
            if category_id not in summary:
                summary[category_id] = {'expense': 0, 'income': 0, 'name': self.get_category_name(category_id)}
            
            summary[category_id][transaction['type']] += transaction['amount']
        
        return summary

    def get_category_name(self, category_id: str) -> str:
        """Get category name by ID"""
        for cat_type in self.categories.values():
            for cat in cat_type:
                if cat['id'] == category_id:
                    return cat['name']
        return 'Unknown'

    def set_budget(self, category_id: str, amount: float, period: str = 'monthly') -> None:
        """Set budget for a category"""
        self.budgets[category_id] = {
            'amount': float(amount),
            'period': period,
            'set_date': datetime.now().isoformat()
        }
        self.save_data()

    def get_budget_status(self) -> Dict:
        """Get budget status for all categories with budgets"""
        status = {}
        current_month = datetime.now().strftime('%Y-%m')
        
        for category_id, budget in self.budgets.items():
            category_name = self.get_category_name(category_id)
            
            # Get expenses for current month
            month_start = f"{current_month}-01T00:00:00"
            month_end = f"{current_month}-31T23:59:59"
            
            monthly_expenses = sum(
                t['amount'] for t in self.get_transactions_by_date_range(month_start, month_end)
                if t['type'] == 'expense' and t['category_id'] == category_id
            )
            
            budget_amount = budget['amount']
            remaining = budget_amount - monthly_expenses
            percentage_used = (monthly_expenses / budget_amount * 100) if budget_amount > 0 else 0
            
            status[category_id] = {
                'name': category_name,
                'budget': budget_amount,
                'spent': monthly_expenses,
                'remaining': remaining,
                'percentage_used': percentage_used,
                'status': 'over' if remaining < 0 else 'under'
            }
        
        return status

    def get_monthly_summary(self, year: int, month: int) -> Dict:
        """Get summary for a specific month"""
        month_start = f"{year}-{month:02d}-01T00:00:00"
        month_end = f"{year}-{month:02d}-31T23:59:59"
        
        transactions = self.get_transactions_by_date_range(month_start, month_end)
        
        total_income = sum(t['amount'] for t in transactions if t['type'] == 'income')
        total_expenses = sum(t['amount'] for t in transactions if t['type'] == 'expense')
        balance = total_income - total_expenses
        
        return {
            'month': f"{year}-{month:02d}",
            'total_income': total_income,
            'total_expenses': total_expenses,
            'balance': balance,
            'transaction_count': len(transactions),
            'category_summary': self.get_category_summary(month_start, month_end)
        }

def display_menu():
    """Display the main menu"""
    print("\n" + "="*50)
    print("          BUDGET TRACKER")
    print("="*50)
    print("1. Add Transaction")
    print("2. View Transactions")
    print("3. Update Transaction")
    print("4. Delete Transaction")
    print("5. View Balance")
    print("6. Category Summary")
    print("7. Set Budget")
    print("8. View Budget Status")
    print("9. Monthly Summary")
    print("10. Export Data")
    print("11. Exit")
    print("="*50)

def display_transaction(transaction: Dict, detailed: bool = False):
    """Display a single transaction"""
    if not transaction:
        print("Transaction not found.")
        return
    
    tracker = BudgetTracker()
    category_name = tracker.get_category_name(transaction['category_id'])
    type_icon = "📈" if transaction['type'] == 'income' else "📉"
    
    print(f"\n{type_icon} Transaction #{transaction['id']}")
    print("-" * 40)
    print(f"💰 Amount: ${transaction['amount']:.2f}")
    print(f"📂 Category: {category_name}")
    print(f"📝 Description: {transaction['description'] or 'No description'}")
    print(f"📅 Date: {transaction['date'][:19]}")
    
    if detailed:
        print(f"🕐 Created: {transaction['created_at'][:19]}")
        if 'updated_at' in transaction:
            print(f"🔄 Updated: {transaction['updated_at'][:19]}")

def display_transactions_list(transactions: List[Dict], title: str = "Transactions"):
    """Display a list of transactions"""
    print(f"\n{title}:")
    print("-" * 80)
    
    if not transactions:
        print("No transactions found.")
        return
    
    tracker = BudgetTracker()
    total_income = 0
    total_expense = 0
    
    for transaction in transactions:
        category_name = tracker.get_category_name(transaction['category_id'])
        type_icon = "📈" if transaction['type'] == 'income' else "📉"
        amount_str = f"+${transaction['amount']:.2f}" if transaction['type'] == 'income' else f"-${transaction['amount']:.2f}"
        
        if transaction['type'] == 'income':
            total_income += transaction['amount']
        else:
            total_expense += transaction['amount']
        
        print(f"#{transaction['id']:3d} {type_icon} {amount_str:>10} | {category_name:<15} | {transaction['description'][:30]}")
    
    print("-" * 80)
    print(f"Total Income: +${total_income:.2f}")
    print(f"Total Expenses: -${total_expense:.2f}")
    print(f"Net: ${total_income - total_expense:.2f}")

def get_transaction_input():
    """Get transaction input from user"""
    print("\nTransaction Types: expense, income")
    transaction_type = input("Enter transaction type: ").strip().lower()
    
    if transaction_type not in ['expense', 'income']:
        print("Invalid transaction type!")
        return None
    
    try:
        amount = float(input("Enter amount: $"))
        if amount <= 0:
            print("Amount must be positive!")
            return None
    except ValueError:
        print("Invalid amount!")
        return None
    
    # Show available categories
    tracker = BudgetTracker()
    categories = tracker.categories[transaction_type]
    print(f"\nAvailable {transaction_type} categories:")
    for i, cat in enumerate(categories, 1):
        print(f"{i}. {cat['name']}")
    
    try:
        cat_choice = int(input("Choose category (number): ")) - 1
        if 0 <= cat_choice < len(categories):
            category_id = categories[cat_choice]['id']
        else:
            print("Invalid category choice!")
            return None
    except ValueError:
        print("Invalid category choice!")
        return None
    
    description = input("Enter description (optional): ").strip()
    
    return {
        'amount': amount,
        'transaction_type': transaction_type,
        'category_id': category_id,
        'description': description
    }

def main():
    """Main application loop"""
    print("Welcome to Budget Tracker!")
    tracker = BudgetTracker()
    
    while True:
        display_menu()
        
        try:
            choice = input("Enter your choice (1-11): ").strip()
        except (KeyboardInterrupt, EOFError):
            print("\n\nGoodbye!")
            break
        
        if choice == '1':
            # Add Transaction
            transaction_data = get_transaction_input()
            if transaction_data:
                try:
                    transaction = tracker.add_transaction(**transaction_data)
                    print(f"\n✅ Transaction added successfully! ID: {transaction['id']}")
                except ValueError as e:
                    print(f"\n❌ Error: {e}")
        
        elif choice == '2':
            # View Transactions
            print("\nFilter options:")
            print("1. All transactions")
            print("2. Recent transactions (last 10)")
            print("3. By date range")
            print("4. By category")
            print("5. By type (income/expense)")
            
            filter_choice = input("Choose filter (1-5): ").strip()
            
            if filter_choice == '1':
                transactions = tracker.transactions
                display_transactions_list(transactions, "All Transactions")
            
            elif filter_choice == '2':
                recent = sorted(tracker.transactions, key=lambda x: x['created_at'], reverse=True)[:10]
                display_transactions_list(recent, "Recent Transactions")
            
            elif filter_choice == '3':
                try:
                    start_date = input("Enter start date (YYYY-MM-DD): ") + "T00:00:00"
                    end_date = input("Enter end date (YYYY-MM-DD): ") + "T23:59:59"
                    transactions = tracker.get_transactions_by_date_range(start_date, end_date)
                    display_transactions_list(transactions, f"Transactions from {start_date[:10]} to {end_date[:10]}")
                except:
                    print("Invalid date format!")
            
            elif filter_choice == '4':
                category_id = input("Enter category ID: ").strip()
                transactions = tracker.get_transactions_by_category(category_id)
                category_name = tracker.get_category_name(category_id)
                display_transactions_list(transactions, f"Transactions in {category_name}")
            
            elif filter_choice == '5':
                trans_type = input("Enter type (income/expense): ").strip().lower()
                if trans_type in ['income', 'expense']:
                    transactions = tracker.get_transactions_by_type(trans_type)
                    display_transactions_list(transactions, f"{trans_type.title()} Transactions")
                else:
                    print("Invalid type!")
            else:
                print("Invalid choice!")
        
        elif choice == '3':
            # Update Transaction
            try:
                transaction_id = int(input("Enter transaction ID to update: "))
                transaction = tracker.get_transaction(transaction_id)
                
                if not transaction:
                    print("Transaction not found!")
                    continue
                
                display_transaction(transaction, detailed=True)
                print("\nWhat would you like to update?")
                print("1. Amount")
                print("2. Description")
                print("3. Category")
                
                update_choice = input("Choose field (1-3): ").strip()
                
                try:
                    if update_choice == '1':
                        new_amount = float(input("Enter new amount: $"))
                        if new_amount > 0:
                            tracker.update_transaction(transaction_id, amount=new_amount)
                            print("✅ Amount updated!")
                        else:
                            print("Amount must be positive!")
                    
                    elif update_choice == '2':
                        new_desc = input("Enter new description: ").strip()
                        tracker.update_transaction(transaction_id, description=new_desc)
                        print("✅ Description updated!")
                    
                    elif update_choice == '3':
                        # Show categories for current transaction type
                        categories = tracker.categories[transaction['type']]
                        print(f"\nAvailable {transaction['type']} categories:")
                        for i, cat in enumerate(categories, 1):
                            print(f"{i}. {cat['name']}")
                        
                        cat_choice = int(input("Choose new category (number): ")) - 1
                        if 0 <= cat_choice < len(categories):
                            new_category = categories[cat_choice]['id']
                            tracker.update_transaction(transaction_id, category_id=new_category)
                            print("✅ Category updated!")
                        else:
                            print("Invalid category choice!")
                    
                    else:
                        print("Invalid choice!")
                        
                except ValueError:
                    print("Invalid input!")
                    
            except ValueError:
                print("Invalid transaction ID!")
        
        elif choice == '4':
            # Delete Transaction
            try:
                transaction_id = int(input("Enter transaction ID to delete: "))
                transaction = tracker.get_transaction(transaction_id)
                
                if transaction:
                    confirm = input(f"Are you sure you want to delete transaction #{transaction_id}? (y/N): ").strip().lower()
                    if confirm in ['y', 'yes']:
                        if tracker.delete_transaction(transaction_id):
                            print("✅ Transaction deleted successfully!")
                        else:
                            print("❌ Failed to delete transaction!")
                    else:
                        print("Deletion cancelled.")
                else:
                    print("❌ Transaction not found!")
            except ValueError:
                print("Invalid transaction ID!")
        
        elif choice == '5':
            # View Balance
            current_balance = tracker.calculate_balance()
            print(f"\n💰 Current Balance: ${current_balance:.2f}")
            
            # Show income vs expenses
            total_income = sum(t['amount'] for t in tracker.transactions if t['type'] == 'income')
            total_expenses = sum(t['amount'] for t in tracker.transactions if t['type'] == 'expense')
            
            print(f"📈 Total Income: ${total_income:.2f}")
            print(f"📉 Total Expenses: ${total_expenses:.2f}")
        
        elif choice == '6':
            # Category Summary
            summary = tracker.get_category_summary()
            print("\n📊 Category Summary:")
            print("-" * 50)
            
            for category_id, data in summary.items():
                print(f"{data['name']}:")
                if data['income'] > 0:
                    print(f"  Income: +${data['income']:.2f}")
                if data['expense'] > 0:
                    print(f"  Expense: -${data['expense']:.2f}")
                print()
        
        elif choice == '7':
            # Set Budget
            print("\nAvailable categories:")
            all_categories = []
            for cat_type, cats in tracker.categories.items():
                for cat in cats:
                    all_categories.append((cat['id'], cat['name'], cat_type))
            
            for i, (cat_id, cat_name, cat_type) in enumerate(all_categories, 1):
                print(f"{i}. {cat_name} ({cat_type})")
            
            try:
                cat_choice = int(input("Choose category (number): ")) - 1
                if 0 <= cat_choice < len(all_categories):
                    category_id, category_name, cat_type = all_categories[cat_choice]
                    budget_amount = float(input(f"Enter monthly budget for {category_name}: $"))
                    
                    if budget_amount >= 0:
                        tracker.set_budget(category_id, budget_amount)
                        print(f"✅ Budget set for {category_name}: ${budget_amount:.2f}/month")
                    else:
                        print("Budget amount must be positive!")
                else:
                    print("Invalid category choice!")
            except ValueError:
                print("Invalid input!")
        
        elif choice == '8':
            # View Budget Status
            status = tracker.get_budget_status()
            
            if not status:
                print("\nNo budgets set. Use option 7 to set budgets.")
                continue
            
            print("\n📊 Budget Status (Current Month):")
            print("-" * 60)
            
            for category_id, data in status.items():
                status_icon = "🔴" if data['status'] == 'over' else "🟢"
                print(f"{status_icon} {data['name']}")
                print(f"   Budget: ${data['budget']:.2f}")
                print(f"   Spent: ${data['spent']:.2f}")
                print(f"   Remaining: ${data['remaining']:.2f}")
                print(f"   Usage: {data['percentage_used']:.1f}%")
                print()
        
        elif choice == '9':
            # Monthly Summary
            try:
                year = int(input("Enter year (YYYY): "))
                month = int(input("Enter month (1-12): "))
                
                if 1 <= month <= 12:
                    summary = tracker.get_monthly_summary(year, month)
                    print(f"\n📅 Monthly Summary for {summary['month']}")
                    print("-" * 40)
                    print(f"Total Income: ${summary['total_income']:.2f}")
                    print(f"Total Expenses: ${summary['total_expenses']:.2f}")
                    print(f"Balance: ${summary['balance']:.2f}")
                    print(f"Transactions: {summary['transaction_count']}")
                    
                    if summary['category_summary']:
                        print("\nCategory Breakdown:")
                        for cat_id, data in summary['category_summary'].items():
                            if data['expense'] > 0 or data['income'] > 0:
                                print(f"  {data['name']}: ${data['expense'] - data['income']:.2f}")
                else:
                    print("Invalid month!")
            except ValueError:
                print("Invalid input!")
        
        elif choice == '10':
            # Export Data
            export_data = {
                'transactions': tracker.transactions,
                'categories': tracker.categories,
                'budgets': tracker.budgets,
                'export_date': datetime.now().isoformat()
            }
            
            filename = f"budget_export_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
            
            with open(filename, 'w') as f:
                json.dump(export_data, f, indent=2, default=str)
            
            print(f"✅ Data exported to {filename}")
        
        elif choice == '11':
            print("Thank you for using Budget Tracker. Goodbye!")
            break
        
        else:
            print("Invalid choice! Please enter 1-11.")
        
        input("\nPress Enter to continue...")

if __name__ == "__main__":
    main()
