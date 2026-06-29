import React, { useState, useEffect } from 'react';
import './TodoList.css';

const API = 'http://localhost:5000/todos';
const PRIORITIES = ['all', 'low', 'medium', 'high'];

export default function TodoList() {
  const [todos, setTodos] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '' });
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  useEffect(() => { fetchTodos(); }, []);

  async function fetchTodos() {
    const res = await fetch(API);
    const data = await res.json();
    setTodos(data);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editId) {
      await fetch(`${API}/${editId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    } else {
      await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    }
    setForm({ title: '', description: '', priority: 'medium', dueDate: '' });
    setShowForm(false);
    setEditId(null);
    fetchTodos();
  }

  async function toggleComplete(todo) {
    await fetch(`${API}/${todo.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...todo, completed: !todo.completed })
    });
    fetchTodos();
  }

  async function deleteTodo(id) {
    if (!window.confirm('Delete this todo?')) return;
    await fetch(`${API}/${id}`, { method: 'DELETE' });
    fetchTodos();
  }

  function startEdit(todo) {
    setForm({ title: todo.title, description: todo.description, priority: todo.priority, dueDate: todo.dueDate || '' });
    setEditId(todo.id);
    setShowForm(true);
  }

  const filtered = todos.filter(t => {
    const matchFilter = filter === 'all' || t.priority === filter;
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    pending: todos.filter(t => !t.completed).length
  };

  return (
    <div className="container">
      <header className="header">
        <h1>📋 My Todos</h1>
        <div className="stats">
          <span className="stat">Total: {stats.total}</span>
          <span className="stat done">Done: {stats.completed}</span>
          <span className="stat pending">Pending: {stats.pending}</span>
        </div>
      </header>

      <div className="toolbar">
        <input className="search" placeholder="Search todos..." value={search} onChange={e => setSearch(e.target.value)} />
        <div className="filters">
          {PRIORITIES.map(p => (
            <button key={p} className={`filter-btn ${filter === p ? 'active' : ''}`} onClick={() => setFilter(p)}>{p}</button>
          ))}
        </div>
        <button className="add-btn" onClick={() => { setShowForm(!showForm); setEditId(null); setForm({ title: '', description: '', priority: 'medium', dueDate: '' }); }}>
          {showForm ? '✕ Cancel' : '+ Add Todo'}
        </button>
      </div>

      {showForm && (
        <form className="todo-form" onSubmit={handleSubmit}>
          <input placeholder="Title *" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
          <textarea placeholder="Description (optional)" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <div className="form-row">
            <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
            <input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
          </div>
          <button type="submit" className="submit-btn">{editId ? 'Update Todo' : 'Add Todo'}</button>
        </form>
      )}

      <ul className="todo-list">
        {filtered.length === 0 && <li className="empty">No todos found. Add one!</li>}
        {filtered.map(todo => (
          <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
            <input type="checkbox" checked={todo.completed} onChange={() => toggleComplete(todo)} />
            <div className="todo-info">
              <a href={`/todo?id=${todo.id}`} className="todo-title">{todo.title}</a>
              {todo.dueDate && <span className="due">📅 {todo.dueDate}</span>}
              <span className={`badge ${todo.priority}`}>{todo.priority}</span>
            </div>
            <div className="todo-actions">
              <button onClick={() => startEdit(todo)} className="edit-btn">✏️</button>
              <button onClick={() => deleteTodo(todo.id)} className="del-btn">🗑️</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
