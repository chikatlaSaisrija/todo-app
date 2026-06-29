# Todo App

A full-stack Todo Application built using React and Node.js.

## Features

* Create new todos
* View all todos
* View todo details
* REST API backend
* Responsive frontend UI

## Tech Stack

### Frontend

* React
* React Router
* CSS

### Backend

* Node.js
* Express.js

## Project Structure

```
todo-app/
├── frontend/
├── backend/
├── docs/
└── README.md
```

## Installation

### Clone Repository

```bash
git clone https://github.com/chikatlaSaisrija/todo-app.git
cd todo-app
```

### Backend Setup

```bash
cd backend
npm install
npm start
```

Backend runs on:

```
http://localhost:5000
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs on:

```
http://localhost:3000
```

## API Endpoints

| Method | Endpoint   | Description    |
| ------ | ---------- | -------------- |
| GET    | /todos     | Get all todos  |
| GET    | /todos/:id | Get todo by ID |
| POST   | /todos     | Create todo    |
| PUT    | /todos/:id | Update todo    |
| DELETE | /todos/:id | Delete todo    |

## Future Enhancements

* User Authentication
* MongoDB Integration
* Dark Mode
* Due Date Reminders

## Author

Gireesh Thupakula
