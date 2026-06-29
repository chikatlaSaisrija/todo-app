import React, { useState, useEffect } from 'react';
import './TodoDetail.css';

const API = 'http://localhost:5000/todos';

export default function TodoDetail({ id }) {
  const [todo, setTodo] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API}/${id}`)
      .then(r => r.ok ? r.json() : Promise.reject('Not found'))
      .then(setTodo)
      .catch(() => setError('Todo not found.'));
  }, [id]);

  async function toggleComplete() {
    const updated = await fetch(`${API}/${todo.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...todo, completed: !todo.completed })
    });
    setTodo(await updated.json());
  }

  if (error) return (
    <div className="detail-container">
      <a href="/" className="back-link">← Back to list</a>
      <div className="error-box">{error}</div>
    </div>
  );

  if (!todo) return <div className="detail-container loading">Loading...</div>;

  return (
    <div className="detail-container">
      <a href="/" className="back-link">← Back to list</a>

      <div className="detail-card">
        <div className="detail-header">
          <span className={`badge ${todo.priority}`}>{todo.priority} priority</span>
          <span className={`status ${todo.completed ? 'done' : 'pending'}`}>{todo.completed ? '✅ Completed' : '⏳ Pending'}</span>
        </div>

        <h1 className={todo.completed ? 'strikethrough' : ''}>{todo.title}</h1>

        {todo.description && (
          <div className="section">
            <label>Description</label>
            <p>{todo.description}</p>
          </div>
        )}

        <div className="meta-grid">
          {todo.dueDate && (
            <div className="meta-item">
              <label>Due Date</label>
              <span>📅 {todo.dueDate}</span>
            </div>
          )}
          <div className="meta-item">
            <label>Created</label>
            <span>{new Date(todo.createdAt).toLocaleString()}</span>
          </div>
          <div className="meta-item">
            <label>Last Updated</label>
            <span>{new Date(todo.updatedAt).toLocaleString()}</span>
          </div>
          <div className="meta-item">
            <label>ID</label>
            <span className="id-text">{todo.id}</span>
          </div>
        </div>

        <button className={`toggle-btn ${todo.completed ? 'undo' : 'complete'}`} onClick={toggleComplete}>
          {todo.completed ? '↩ Mark as Pending' : '✓ Mark as Complete'}
        </button>
      </div>
    </div>
  );
}
