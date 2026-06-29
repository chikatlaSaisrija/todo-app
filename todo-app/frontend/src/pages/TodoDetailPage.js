import React, { useEffect, useState } from 'react';
import { fetchTodo, updateTodo, toggleTodo, deleteTodo } from '../api';
import styles from './TodoDetailPage.module.css';

const PRIORITY_MAP = {
  high: { label: 'High', color: '#f87171', emoji: '🔴' },
  medium: { label: 'Medium', color: '#facc15', emoji: '🟡' },
  low: { label: 'Low', color: '#4ade80', emoji: '🟢' },
};

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function formatDueDate(date) {
  if (!date) return null;
  const d = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  const diff = (d - today) / 86400000;
  const label = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  if (diff < 0) return { label, status: `Overdue by ${Math.abs(diff)} day(s)`, color: '#f87171' };
  if (diff === 0) return { label, status: 'Due today', color: '#facc15' };
  if (diff === 1) return { label, status: 'Due tomorrow', color: '#facc15' };
  return { label, status: `${diff} days away`, color: '#4ade80' };
}

export default function TodoDetailPage({ id, navigate }) {
  const [todo, setTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await fetchTodo(id);
        setTodo(data);
        setForm({
          title: data.title,
          description: data.description,
          priority: data.priority,
          dueDate: data.dueDate ? data.dueDate.split('T')[0] : '',
          tags: [...(data.tags || [])],
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function handleToggle() {
    try {
      const updated = await toggleTodo(id);
      setTodo(updated);
    } catch {}
  }

  async function handleSave() {
    if (!form.title.trim()) { setSaveError('Title is required.'); return; }
    setSaving(true);
    setSaveError('');
    try {
      const updated = await updateTodo(id, {
        title: form.title,
        description: form.description,
        priority: form.priority,
        dueDate: form.dueDate || null,
        tags: form.tags,
      });
      setTodo(updated);
      setEditing(false);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleCancelEdit() {
    setForm({
      title: todo.title,
      description: todo.description,
      priority: todo.priority,
      dueDate: todo.dueDate ? todo.dueDate.split('T')[0] : '',
      tags: [...(todo.tags || [])],
    });
    setSaveError('');
    setEditing(false);
  }

  async function handleDelete() {
    if (!window.confirm('Permanently delete this todo?')) return;
    try {
      await deleteTodo(id);
      navigate('/');
    } catch {}
  }

  function addTag(e) {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const t = tagInput.trim().replace(/,$/, '');
      if (t && !form.tags.includes(t)) {
        setForm((f) => ({ ...f, tags: [...f.tags, t] }));
      }
      setTagInput('');
    }
  }

  function removeTag(tag) {
    setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }));
  }

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.loadingState}>Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <div className={styles.errorState}>
          <p>{error}</p>
          <button className={styles.backBtn} onClick={() => navigate('/')}>← Back to list</button>
        </div>
      </div>
    );
  }

  const priority = PRIORITY_MAP[todo.priority] || PRIORITY_MAP.medium;
  const due = formatDueDate(todo.dueDate);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <button className={styles.backLink} onClick={() => navigate('/')}>
            ← All Todos
          </button>
          <div className={styles.headerActions}>
            {!editing && (
              <button className={styles.editBtn} onClick={() => setEditing(true)}>Edit</button>
            )}
            <button className={styles.deleteBtn} onClick={handleDelete}>Delete</button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.card}>
          {!editing ? (
            <>
              <div className={styles.cardHeader}>
                <button
                  className={`${styles.checkbox} ${todo.completed ? styles.checked : ''}`}
                  onClick={handleToggle}
                >
                  {todo.completed ? '✓' : ''}
                </button>
                <h1 className={`${styles.title} ${todo.completed ? styles.titleDone : ''}`}>
                  {todo.title}
                </h1>
              </div>

              {todo.completed && (
                <div className={styles.completedBadge}>✓ Completed</div>
              )}

              {todo.description && (
                <div className={styles.section}>
                  <div className={styles.sectionLabel}>Description</div>
                  <p className={styles.description}>{todo.description}</p>
                </div>
              )}

              <div className={styles.metaGrid}>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Priority</span>
                  <span className={styles.metaValue} style={{ color: priority.color }}>
                    {priority.emoji} {priority.label}
                  </span>
                </div>

                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Due Date</span>
                  <span className={styles.metaValue}>
                    {due ? (
                      <span>
                        {due.label}
                        <br />
                        <span style={{ color: due.color, fontSize: 13 }}>{due.status}</span>
                      </span>
                    ) : '—'}
                  </span>
                </div>

                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Created</span>
                  <span className={styles.metaValue}>{formatDate(todo.createdAt)}</span>
                </div>

                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Last updated</span>
                  <span className={styles.metaValue}>{formatDate(todo.updatedAt)}</span>
                </div>
              </div>

              {todo.tags && todo.tags.length > 0 && (
                <div className={styles.section}>
                  <div className={styles.sectionLabel}>Tags</div>
                  <div className={styles.tagList}>
                    {todo.tags.map((tag) => (
                      <span key={tag} className={styles.tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              )}

              <div className={styles.idInfo}>
                <span className={styles.metaLabel}>ID</span>
                <code className={styles.idCode}>{todo.id}</code>
              </div>
            </>
          ) : (
            <>
              <h2 className={styles.editHeading}>Edit Todo</h2>

              {saveError && <div className={styles.errorBanner}>{saveError}</div>}

              <div className={styles.form}>
                <div className={styles.field}>
                  <label>Title *</label>
                  <input
                    autoFocus
                    className={styles.input}
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  />
                </div>
                <div className={styles.field}>
                  <label>Description</label>
                  <textarea
                    className={styles.textarea}
                    rows={4}
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  />
                </div>
                <div className={styles.fieldRow}>
                  <div className={styles.field}>
                    <label>Priority</label>
                    <select
                      className={styles.select}
                      value={form.priority}
                      onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                    >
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
                      value={form.dueDate}
                      onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                    />
                  </div>
                </div>
                <div className={styles.field}>
                  <label>Tags <span className={styles.hint}>(press Enter to add)</span></label>
                  <input
                    className={styles.input}
                    placeholder="Add tag..."
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={addTag}
                  />
                  {form.tags && form.tags.length > 0 && (
                    <div className={styles.tagList} style={{ marginTop: 8 }}>
                      {form.tags.map((t) => (
                        <span key={t} className={styles.tag}>
                          {t} <button type="button" onClick={() => removeTag(t)}>×</button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className={styles.editActions}>
                  <button className={styles.cancelBtn} onClick={handleCancelEdit}>Cancel</button>
                  <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
