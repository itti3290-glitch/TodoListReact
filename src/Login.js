import React, { useState } from 'react';
import service from './service.js';

// Login page (existing user) and register page (new user), switched with two tabs.
function Login({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);

  const isRegister = mode === 'register';

  async function submit(e) {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Please enter a username and a password');
      return;
    }

    setLoading(true);
    setSlow(false);
    // The free server sleeps when idle - after a few seconds tell the user it is waking up.
    const slowTimer = setTimeout(() => setSlow(true), 4000);

    try {
      if (isRegister) {
        await service.register(username.trim(), password);
      } else {
        await service.login(username.trim(), password);
      }
      onLogin();
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) {
        setError('Wrong username or password. New here? Click "Sign up" above.');
      } else if (status === 409) {
        setError('This username is already taken - choose another one, or log in.');
      } else if (!err.response) {
        setError('The server did not answer. It may still be waking up - please try again in a moment.');
      } else {
        setError('Something went wrong, please try again.');
      }
    } finally {
      clearTimeout(slowTimer);
      setLoading(false);
      setSlow(false);
    }
  }

  function switchMode(newMode) {
    setMode(newMode);
    setError('');
  }

  return (
    <section className="todoapp">
      <header className="header">
        <h1>todos</h1>

        <div style={styles.tabs}>
          <button type="button" onClick={() => switchMode('login')}
            style={{ ...styles.tab, ...(isRegister ? {} : styles.activeTab) }}>
            Log in
          </button>
          <button type="button" onClick={() => switchMode('register')}
            style={{ ...styles.tab, ...(isRegister ? styles.activeTab : {}) }}>
            Sign up
          </button>
        </div>

        <form onSubmit={submit}>
          <input
            className="new-todo"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
            disabled={loading}
          />
          <input
            className="new-todo"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />
          <button type="submit" disabled={loading}
            style={{ ...styles.button, ...(loading ? styles.buttonLoading : {}) }}>
            {loading ? 'Connecting...' : isRegister ? 'Create my user' : 'Log in'}
          </button>
        </form>
      </header>

      {slow && (
        <p style={styles.info}>The server is waking up (free plan) - this can take up to a minute...</p>
      )}
      {error && <p style={styles.error}>{error}</p>}
    </section>
  );
}

const styles = {
  tabs: {
    display: 'flex',
    borderBottom: '1px solid #e6e6e6',
  },
  tab: {
    flex: 1,
    padding: '14px',
    border: 'none',
    borderBottom: '3px solid transparent',
    background: '#fff',
    color: '#999',
    fontSize: '20px',
    cursor: 'pointer',
  },
  activeTab: {
    color: '#b83f45',
    borderBottom: '3px solid #b83f45',
    fontWeight: 'bold',
  },
  button: {
    width: '100%',
    padding: '14px',
    border: 'none',
    background: '#b83f45',
    color: '#fff',
    fontSize: '20px',
    cursor: 'pointer',
  },
  buttonLoading: {
    background: '#c9878a',
    cursor: 'wait',
  },
  info: {
    color: '#777',
    textAlign: 'center',
    padding: '12px',
    margin: 0,
  },
  error: {
    color: '#b83f45',
    textAlign: 'center',
    padding: '12px',
    margin: 0,
  },
};

export default Login;
