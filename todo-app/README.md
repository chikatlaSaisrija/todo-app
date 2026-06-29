# Todo App

A full-stack Todo application with a React frontend and Node.js/Express backend.

## Features

### Frontend (React)

**Todo List Page (`/`)**
- View all todos in a list
- Add a new todo with title, description, priority, and due date
- Edit an existing todo inline
- Delete a todo (with confirmation)
- Mark a todo as complete/incomplete via checkbox
- Search todos by title
- Filter todos by priority (all / low / medium / high)
- Stats bar showing total, completed, and pending counts
- Click a todo title to navigate to its detail page

**Todo Detail Page (`/todo?id=<todoId>`)**
- View full details of a single todo by query parameter `id`
- Shows title, description, priority badge, status, due date, created/updated timestamps, and ID
- Toggle complete/pending status from this page
- Back button to return to the list

### Backend (Node.js + Express)

**REST API**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/todos` | Get all todos |
| GET | `/todos/:id` | Get a single todo by ID |
| POST | `/todos` | Create a new todo |
| PUT | `/todos/:id` | Update an existing todo |
| DELETE | `/todos/:id` | Delete a todo |

**Todo fields:** `id`, `title`, `description`, `priority` (low/medium/high), `dueDate`, `completed`, `createdAt`, `updatedAt`

Data is persisted in `todos.json` in the backend directory.

## Project Structure

```
todo-app/
├── backend/
│   ├── index.js        # Express server + all API routes
│   ├── todos.json      # Auto-created data file
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js              # Simple path-based router
│   │   ├── index.js
│   │   ├── index.css
│   │   └── pages/
│   │       ├── TodoList.js     # Main list page
│   │       ├── TodoList.css
│   │       ├── TodoDetail.js   # Single todo detail page
│   │       └── TodoDetail.css
│   └── package.json
└── README.md
```

## Setup & Running

### Backend
```bash
cd backend
npm install
npm start         # runs on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm start         # runs on http://localhost:3000
```

Open http://localhost:3000 in your browser.
