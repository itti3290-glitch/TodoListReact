import React, { useState } from 'react';
import service from './service.js';

// Login page (existing user) and register page (new user) in one component.
function Login({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const isRegister = mode === 'register';

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await service.register(username, password);
      } else {
        await service.login(username, password);
      }
      onLogin();
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) setError('Wrong username or password');
      else if (status === 409) setError('This username is already taken');
      else setError('Something went wrong, please try again');
    }
  }

  function switchMode() {
    setMode(isRegister ? 'login' : 'register');
    setError('');
  }

  return (
    <section className="todoapp">
      <header className="header">
        <h1>todos</h1>
        <form onSubmit={submit}>
          <input
            className="new-todo"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
          />
          <input
            className="new-todo"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" style={styles.button}>
            {isRegister ? 'Sign up' : 'Log in'}
          </button>
        </form>
      </header>
      {error && <p style={styles.error}>{error}</p>}
      <footer className="footer" style={styles.footer}>
        <button type="button" onClick={switchMode} style={styles.link}>
          {isRegister ? 'Already have a user? Log in' : 'New user? Sign up'}
        </button>
      </footer>
    </section>
  );
}

const styles = {
  button: {
    width: '100%',
    padding: '14px',
    border: 'none',
    background: '#b83f45',
    color: '#fff',
    fontSize: '20px',
    cursor: 'pointer',
  },
  error: {
    color: '#b83f45',
    textAlign: 'center',
    padding: '10px',
    margin: 0,
  },
  footer: {
    textAlign: 'center',
  },
  link: {
    border: 'none',
    background: 'none',
    color: '#777',
    cursor: 'pointer',
    textDecoration: 'underline',
  },
};

export default Login;
