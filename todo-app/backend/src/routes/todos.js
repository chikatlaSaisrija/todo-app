const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readTodos, writeTodos } = require('../store');

const router = express.Router();

// GET /api/todos - List all todos (supports ?search=, ?priority=, ?status=)
router.get('/', (req, res) => {
  try {
    let todos = readTodos();
    const { search, priority, status } = req.query;

    if (search) {
      const q = search.toLowerCase();
      todos = todos.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q)) ||
          (t.tags && t.tags.some((tag) => tag.toLowerCase().includes(q)))
      );
    }
    if (priority) {
      todos = todos.filter((t) => t.priority === priority);
    }
    if (status === 'completed') {
      todos = todos.filter((t) => t.completed);
    } else if (status === 'active') {
      todos = todos.filter((t) => !t.completed);
    }

    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read todos' });
  }
});

// GET /api/todos/:id - Get single todo
router.get('/:id', (req, res) => {
  try {
    const todos = readTodos();
    const todo = todos.find((t) => t.id === req.params.id);
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    res.json(todo);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read todo' });
  }
});

// POST /api/todos - Create a new todo
router.post('/', (req, res) => {
  try {
    const { title, description, priority, dueDate, tags } = req.body;
    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Title is required' });
    }

    const newTodo = {
      id: uuidv4(),
      title: title.trim(),
      description: description ? description.trim() : '',
      completed: false,
      priority: ['low', 'medium', 'high'].includes(priority) ? priority : 'medium',
      dueDate: dueDate || null,
      tags: Array.isArray(tags) ? tags : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const todos = readTodos();
    todos.unshift(newTodo);
    writeTodos(todos);

    res.status(201).json(newTodo);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create todo' });
  }
});

// PUT /api/todos/:id - Full update
router.put('/:id', (req, res) => {
  try {
    const todos = readTodos();
    const index = todos.findIndex((t) => t.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Todo not found' });

    const { title, description, completed, priority, dueDate, tags } = req.body;
    if (title !== undefined && title.trim() === '') {
      return res.status(400).json({ error: 'Title cannot be empty' });
    }

    const updated = {
      ...todos[index],
      title: title !== undefined ? title.trim() : todos[index].title,
      description: description !== undefined ? description.trim() : todos[index].description,
      completed: completed !== undefined ? completed : todos[index].completed,
      priority:
        priority !== undefined && ['low', 'medium', 'high'].includes(priority)
          ? priority
          : todos[index].priority,
      dueDate: dueDate !== undefined ? dueDate : todos[index].dueDate,
      tags: Array.isArray(tags) ? tags : todos[index].tags,
      updatedAt: new Date().toISOString(),
    };

    todos[index] = updated;
    writeTodos(todos);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update todo' });
  }
});

// PATCH /api/todos/:id/toggle - Toggle completed
router.patch('/:id/toggle', (req, res) => {
  try {
    const todos = readTodos();
    const index = todos.findIndex((t) => t.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Todo not found' });

    todos[index].completed = !todos[index].completed;
    todos[index].updatedAt = new Date().toISOString();
    writeTodos(todos);
    res.json(todos[index]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle todo' });
  }
});

// DELETE /api/todos/:id - Delete a todo
router.delete('/:id', (req, res) => {
  try {
    const todos = readTodos();
    const index = todos.findIndex((t) => t.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: 'Todo not found' });

    todos.splice(index, 1);
    writeTodos(todos);
    res.json({ message: 'Todo deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete todo' });
  }
});

// DELETE /api/todos - Delete all completed
router.delete('/', (req, res) => {
  try {
    if (req.query.completed === 'true') {
      const todos = readTodos();
      const remaining = todos.filter((t) => !t.completed);
      writeTodos(remaining);
      return res.json({ message: 'Completed todos cleared', deleted: todos.length - remaining.length });
    }
    res.status(400).json({ error: 'Missing query param' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear todos' });
  }
});

module.exports = router;
