import React, { useEffect, useState, useCallback } from 'react';
import { fetchTodos, createTodo, toggleTodo, deleteTodo, clearCompleted } from '../api';
import styles from './TodoListPage.module.css';

const PRIORITY_LABELS = { high: 'High', medium: 'Medium', low: 'Low' };

function AddTodoModal({ onClose, onAdd }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function addTag(e) {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const t = tagInput.trim().replace(/,$/, '');
      if (t && !tags.includes(t)) setTags([...tags, t]);
      setTagInput('');
    }
  }

  function removeTag(tag) {
    setTags(tags.filter((t) => t !== tag));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required.'); return; }
    setLoading(true);
    try {
      const todo = await createTodo({ title, description, priority, dueDate: dueDate || null, tags });
      onAdd(todo);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>New Todo</h2>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.errorBanner}>{error}</div>}
          <div className={styles.field}>
            <label>Title *</label>
            <input
              autoFocus
              className={styles.input}
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className={styles.field}>
            <label>Description</label>
            <textarea
              className={styles.textarea}
              placeholder="Add some details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          <div className={styles.fieldRow}>
            <div className={styles.field}>
              <label>Priority</label>
              <select className={styles.select} value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
            <div className={styles.field}>
              <label>Due Date</label>
              <input
                type="date"
                className={styles.input}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>
          <div className={styles.field}>
            <label>Tags <span className={styles.hint}>(press Enter to add)</span></label>
            <input
              className={styles.input}
              placeholder="e.g. work, personal"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={addTag}
            />
            {tags.length > 0 && (
              <div className={styles.tagList}>
                {tags.map((t) => (
                  <span key={t} className={styles.tag}>
                    {t} <button type="button" onClick={() => removeTag(t)}>×</button>
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className={styles.modalActions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? 'Adding...' : 'Add Todo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PriorityDot({ priority }) {
  const colors = { high: '#f87171', medium: '#facc15', low: '#4ade80' };
  return (
    <span
      title={PRIORITY_LABELS[priority]}
      style={{
        display: 'inline-block', width: 8, height: 8,
        borderRadius: '50%', background: colors[priority] || '#888',
        flexShrink: 0,
      }}
    />
  );
}

function formatDue(date) {
  if (!date) return null;
  const d = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  const diff = (d - today) / 86400000;
  if (diff < 0) return { label: 'Overdue', color: '#f87171' };
  if (diff === 0) return { label: 'Due today', color: '#facc15' };
  if (diff === 1) return { label: 'Due tomorrow', color: '#facc15' };
  return { label: `Due ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`, color: '#8888aa' };
}

export default function TodoListPage({ navigate }) {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filterPriority) params.priority = filterPriority;
      if (filterStatus) params.status = filterStatus;
      const data = await fetchTodos(params);
      setTodos(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, filterPriority, filterStatus]);

  useEffect(() => { load(); }, [load]);

  async function handleToggle(id) {
    try {
      const updated = await toggleTodo(id);
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch {}
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this todo?')) return;
    try {
      await deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch {}
  }

  async function handleClearCompleted() {
    if (!window.confirm('Delete all completed todos?')) return;
    try {
      await clearCompleted();
      setTodos((prev) => prev.filter((t) => !t.completed));
    } catch {}
  }

  const completed = todos.filter((t) => t.completed).length;
  const total = todos.length;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>✦</span>
            <span className={styles.logoText}>Taski</span>
          </div>
          <button className={styles.addBtn} onClick={() => setShowModal(true)}>
            + New Todo
          </button>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.statsBar}>
          <span className={styles.statItem}>
            <span className={styles.statNum}>{total}</span> total
          </span>
          <span className={styles.statItem}>
            <span className={styles.statNum} style={{ color: '#4ade80' }}>{completed}</span> done
          </span>
          <span className={styles.statItem}>
            <span className={styles.statNum} style={{ color: '#7c6af7' }}>{total - completed}</span> remaining
          </span>
          {completed > 0 && (
            <button className={styles.clearBtn} onClick={handleClearCompleted}>
              Clear completed
            </button>
          )}
        </div>

        <div className={styles.controls}>
          <input
            className={styles.searchInput}
            placeholder="Search todos, tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className={styles.filterSelect}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
          <select
            className={styles.filterSelect}
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
          >
            <option value="">All priorities</option>
            <option value="high">🔴 High</option>
            <option value="medium">🟡 Medium</option>
            <option value="low">🟢 Low</option>
          </select>
        </div>

        {error && <div className={styles.errorBanner}>{error}</div>}

        {loading ? (
          <div className={styles.loadingState}>Loading...</div>
        ) : todos.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>📋</span>
            <p>No todos found. {search || filterPriority || filterStatus ? 'Try clearing filters.' : 'Add one above!'}</p>
          </div>
        ) : (
          <ul className={styles.todoList}>
            {todos.map((todo) => {
              const due = formatDue(todo.dueDate);
              return (
                <li
                  key={todo.id}
                  className={`${styles.todoItem} ${todo.completed ? styles.completed : ''}`}
                >
                  <button
                    className={styles.checkbox}
                    onClick={() => handleToggle(todo.id)}
                    title={todo.completed ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {todo.completed ? '✓' : ''}
                  </button>

                  <div
                    className={styles.todoContent}
                    onClick={() => navigate(`/todo?id=${todo.id}`)}
                  >
                    <div className={styles.todoTop}>
                      <PriorityDot priority={todo.priority} />
                      <span className={styles.todoTitle}>{todo.title}</span>
                    </div>
                    {todo.description && (
                      <p className={styles.todoDesc}>{todo.description}</p>
                    )}
                    <div className={styles.todoMeta}>
                      {due && <span className={styles.dueTag} style={{ color: due.color }}>{due.label}</span>}
                      {todo.tags && todo.tags.map((tag) => (
                        <span key={tag} className={styles.tag}>{tag}</span>
                      ))}
                    </div>
                  </div>

                  <div className={styles.todoActions}>
                    <button
                      className={styles.viewBtn}
                      onClick={() => navigate(`/todo?id=${todo.id}`)}
                      title="View details"
                    >
                      →
                    </button>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(todo.id)}
                      title="Delete"
                    >
                      ✕
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>

      {showModal && (
        <AddTodoModal
          onClose={() => setShowModal(false)}
          onAdd={(newTodo) => setTodos((prev) => [newTodo, ...prev])}
        />
      )}
    </div>
  );
}
