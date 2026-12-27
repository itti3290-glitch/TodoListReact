import React, { useEffect, useState } from 'react';
import service, { getToken, getUsername, logout } from './service.js';
import Login from './Login.js';

function Todos({ onLogout }) {
  const [newTodo, setNewTodo] = useState("");
  const [todos, setTodos] = useState([]);

  async function getTodos() {
    const todos = await service.getTasks();
    setTodos(todos);
  }

  async function createTodo(e) {
    e.preventDefault();
    if (!newTodo.trim()) return;
    await service.addTask(newTodo);
    setNewTodo("");//clear input
    await getTodos();//refresh tasks list (in order to see the new one)
  }

  async function updateCompleted(todo, isComplete) {
    await service.setCompleted(todo.id, isComplete);
    await getTodos();//refresh tasks list (in order to see the updated one)
  }

  async function deleteTodo(id) {
    await service.deleteTask(id);
    await getTodos();//refresh tasks list
  }

  useEffect(() => {
    getTodos();
  }, []);

  return (
    <section className="todoapp">
      <header className="header">
        <h1>todos</h1>
        <form onSubmit={createTodo}>
          <input className="new-todo" placeholder="Well, let's take on the day" value={newTodo} onChange={(e) => setNewTodo(e.target.value)} />
        </form>
      </header>
      <section className="main" style={{ display: "block" }}>
        <ul className="todo-list">
          {todos.map(todo => {
            return (
              <li className={todo.isComplete ? "completed" : ""} key={todo.id}>
                <div className="view">
                  <input className="toggle" type="checkbox" defaultChecked={todo.isComplete} onChange={(e) => updateCompleted(todo, e.target.checked)} />
                  <label>{todo.name}</label>
                  <button className="destroy" onClick={() => deleteTodo(todo.id)}></button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      <footer style={{ textAlign: "center", color: "#777", padding: "12px 15px", borderTop: "1px solid #e6e6e6" }}>
        <span>Hello {getUsername()} · </span>
        <button type="button" onClick={onLogout} style={{ border: "none", background: "none", color: "#777", cursor: "pointer", textDecoration: "underline" }}>
          Log out
        </button>
      </footer>
    </section >
  );
}

function App() {
  const [loggedIn, setLoggedIn] = useState(!!getToken());

  function handleLogout() {
    logout();
    setLoggedIn(false);
  }

  return loggedIn
    ? <Todos onLogout={handleLogout} />
    : <Login onLogin={() => setLoggedIn(true)} />;
}

export default App;
