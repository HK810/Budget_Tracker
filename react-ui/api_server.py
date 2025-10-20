#!/usr/bin/env python3

import os
import sys
from pathlib import Path
from flask import Flask, jsonify, request
from flask_cors import CORS

# Add parent directory to path to import BudgetTracker
CURRENT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = CURRENT_DIR.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from budget_tracker import BudgetTracker

app = Flask(__name__)
CORS(app)

# Initialize budget tracker
tracker = BudgetTracker()

@app.route('/api/transactions', methods=['GET'])
def get_transactions():
    """Get all transactions"""
    return jsonify(tracker.transactions)

@app.route('/api/transactions', methods=['POST'])
def add_transaction():
    """Add a new transaction"""
    data = request.json
    try:
        transaction = tracker.add_transaction(
            amount=data['amount'],
            transaction_type=data['type'],
            category_id=data['category_id'],
            description=data.get('description', ''),
            date_str=data.get('date')
        )
        return jsonify(transaction), 201
    except ValueError as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/transactions/<int:transaction_id>', methods=['PUT'])
def update_transaction(transaction_id):
    """Update a transaction"""
    data = request.json
    try:
        transaction = tracker.update_transaction(transaction_id, **data)
        if transaction:
            return jsonify(transaction)
        return jsonify({'error': 'Transaction not found'}), 404
    except ValueError as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/transactions/<int:transaction_id>', methods=['DELETE'])
def delete_transaction(transaction_id):
    """Delete a transaction"""
    if tracker.delete_transaction(transaction_id):
        return jsonify({'message': 'Transaction deleted'})
    return jsonify({'error': 'Transaction not found'}), 404

@app.route('/api/categories', methods=['GET'])
def get_categories():
    """Get all categories"""
    return jsonify(tracker.categories)

@app.route('/api/balance', methods=['GET'])
def get_balance():
    """Get current balance"""
    balance = tracker.calculate_balance()
    return jsonify({'balance': balance})

@app.route('/api/summary', methods=['GET'])
def get_summary():
    """Get category summary"""
    summary = tracker.get_category_summary()
    return jsonify(summary)

@app.route('/api/budgets', methods=['GET'])
def get_budgets():
    """Get all budgets"""
    return jsonify(tracker.budgets)

@app.route('/api/budgets', methods=['POST'])
def set_budget():
    """Set a budget"""
    data = request.json
    try:
        tracker.set_budget(
            category_id=data['category_id'],
            amount=data['amount'],
            period=data.get('period', 'monthly')
        )
        return jsonify({'message': 'Budget set successfully'})
    except ValueError as e:
        return jsonify({'error': str(e)}), 400

@app.route('/api/budget-status', methods=['GET'])
def get_budget_status():
    """Get budget status"""
    status = tracker.get_budget_status()
    return jsonify(status)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5002, debug=True)