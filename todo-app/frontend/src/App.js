import React from 'react';
import TodoList from './pages/TodoList';
import TodoDetail from './pages/TodoDetail';

// Simple router without react-router-dom
function App() {
  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);
  const todoId = params.get('id');

  if (path === '/todo' && todoId) {
    return <TodoDetail id={todoId} />;
  }
  return <TodoList />;
}

export default App;
