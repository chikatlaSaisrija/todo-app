const express = require('express');
const cors = require('cors');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 5000;
const DATA_FILE = './todos.json';

app.use(cors());
app.use(express.json());

// Load todos from file
function loadTodos() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

// Save todos to file
function saveTodos(todos) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2));
}

// GET all todos
app.get('/todos', (req, res) => {
  const todos = loadTodos();
  res.json(todos);
});

// GET single todo by ID
app.get('/todos/:id', (req, res) => {
  const todos = loadTodos();
  const todo = todos.find(t => t.id === req.params.id);
  if (!todo) return res.status(404).json({ error: 'Todo not found' });
  res.json(todo);
});

// POST create todo
app.post('/todos', (req, res) => {
  const { title, description, priority, dueDate } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });

  const todo = {
    id: uuidv4(),
    title,
    description: description || '',
    priority: priority || 'medium',
    dueDate: dueDate || null,
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const todos = loadTodos();
  todos.push(todo);
  saveTodos(todos);
  res.status(201).json(todo);
});

// PUT update todo
app.put('/todos/:id', (req, res) => {
  const todos = loadTodos();
  const index = todos.findIndex(t => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Todo not found' });

  todos[index] = {
    ...todos[index],
    ...req.body,
    id: todos[index].id,
    createdAt: todos[index].createdAt,
    updatedAt: new Date().toISOString()
  };

  saveTodos(todos);
  res.json(todos[index]);
});

// DELETE todo
app.delete('/todos/:id', (req, res) => {
  const todos = loadTodos();
  const filtered = todos.filter(t => t.id !== req.params.id);
  if (filtered.length === todos.length) return res.status(404).json({ error: 'Todo not found' });
  saveTodos(filtered);
  res.json({ message: 'Todo deleted' });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
