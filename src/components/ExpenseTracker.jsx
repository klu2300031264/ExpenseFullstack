import React, { useState, useEffect } from 'react';
import './style.css';

const BASE_URL = import.meta.env.VITE_API_URL;

const ExpenseTracker = () => {
  const [expenses, setExpenses] = useState([]);
  const [expense, setExpense] = useState({
    id: '',
    description: '',
    amount: '',
    date: '',
    category: ''
  });
  const [idToFetch, setIdToFetch] = useState('');
  const [fetchedExpense, setFetchedExpense] = useState(null);
  const [message, setMessage] = useState('');
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    fetchAllExpenses();
  }, []);

  // Fetch all expenses
  const fetchAllExpenses = async () => {
    try {
      const response = await fetch(`${BASE_URL}/expenseapi/all`);
      if (!response.ok) throw new Error('Failed to fetch expenses.');
      const data = await response.json();
      setExpenses(data);
      setMessage('');
    } catch (err) {
      setMessage(err.message);
      setExpenses([]);
    }
  };

  const handleChange = (e) => {
    setExpense({ ...expense, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    for (let key in expense) {
      if (!expense[key] || expense[key].toString().trim() === '') {
        setMessage(`Please fill out the ${key} field.`);
        return false;
      }
    }
    return true;
  };

  const addExpense = async () => {
    if (!validateForm()) return;

    try {
      const response = await fetch(`${BASE_URL}/expenseapi/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expense)
      });
      if (!response.ok) throw new Error('Failed to add expense.');
      const newExp = await response.json();
      setExpenses([...expenses, newExp]);
      setMessage('Expense added successfully!');
      resetForm();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const updateExpense = async () => {
    if (!validateForm()) return;

    try {
      const response = await fetch(`${BASE_URL}/expenseapi/update`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expense)
      });
      if (!response.ok) throw new Error('Failed to update expense.');
      const updatedExp = await response.json();
      setExpenses(expenses.map((exp) => exp.id === updatedExp.id ? updatedExp : exp));
      setMessage('Expense updated successfully!');
      resetForm();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const deleteExpense = async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/expenseapi/delete/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete expense.');
      setExpenses(expenses.filter((exp) => exp.id !== id));
      setMessage(`Expense with ID ${id} deleted successfully!`);
    } catch (err) {
      setMessage(err.message);
    }
  };

  const getExpenseById = async () => {
    setFetchedExpense(null);
    try {
      const response = await fetch(`${BASE_URL}/expenseapi/get/${idToFetch}`);
      if (!response.ok) throw new Error('Expense not found.');
      const data = await response.json();
      setFetchedExpense(data);
      setMessage('');
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleEdit = (exp) => {
    setExpense(exp);
    setEditMode(true);
    setMessage(`Editing expense with ID ${exp.id}`);
  };

  const resetForm = () => {
    setExpense({
      id: '',
      description: '',
      amount: '',
      date: '',
      category: ''
    });
    setEditMode(false);
  };

  return (
    <div className="expense-container">
      {message && (
        <div className={`message-banner ${message.toLowerCase().includes('failed') ? 'error' : 'success'}`}>
          {message}
        </div>
      )}

      <h2>Expense Management</h2>

      {/* Add/Edit Expense Form */}
      <div>
        <h3>{editMode ? 'Edit Expense' : 'Add Expense'}</h3>
        <div className="form-grid">
          <input type="number" name="id" placeholder="ID" value={expense.id} onChange={handleChange} />
          <input type="text" name="description" placeholder="Description" value={expense.description} onChange={handleChange} />
          <input type="number" name="amount" placeholder="Amount" value={expense.amount} onChange={handleChange} />
          <input type="date" name="date" placeholder="Date" value={expense.date} onChange={handleChange} />
          <input type="text" name="category" placeholder="Category" value={expense.category} onChange={handleChange} />
        </div>
        <div className="btn-group">
          {!editMode ? (
            <button className="btn-blue" onClick={addExpense}>Add Expense</button>
          ) : (
            <>
              <button className="btn-green" onClick={updateExpense}>Update Expense</button>
              <button className="btn-gray" onClick={resetForm}>Cancel</button>
            </>
          )}
        </div>
      </div>

      {/* Get Expense by ID */}
      <div>
        <h3>Get Expense By ID</h3>
        <input
          type="number"
          value={idToFetch}
          onChange={(e) => setIdToFetch(e.target.value)}
          placeholder="Enter ID"
        />
        <button className="btn-blue" onClick={getExpenseById}>Fetch</button>
        {fetchedExpense && (
          <div>
            <h4>Expense Found:</h4>
            <pre>{JSON.stringify(fetchedExpense, null, 2)}</pre>
          </div>
        )}
      </div>

      {/* All Expenses Table */}
      <div>
        <h3>All Expenses</h3>
        {expenses.length > 0 ? (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {Object.keys(expense).map((key) => (
                    <th key={key}>{key}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => (
                  <tr key={exp.id}>
                    {Object.keys(expense).map((key) => (
                      <td key={key}>{exp[key]}</td>
                    ))}
                    <td>
                      <div className="action-buttons">
                        <button className="btn-green" onClick={() => handleEdit(exp)}>Edit</button>
                        <button className="btn-red" onClick={() => deleteExpense(exp.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No expenses found.</p>
        )}
      </div>
    </div>
  );
};

export default ExpenseTracker;
