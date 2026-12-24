import axios from 'axios';

// ---------- Config Defaults ----------
// The API address comes from the environment variable REACT_APP_API_URL
// (.env locally, Environment in Render) - never a hard-coded localhost address.
axios.defaults.baseURL = process.env.REACT_APP_API_URL;

const TOKEN_KEY = 'token';
const USERNAME_KEY = 'username';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getUsername() {
  return localStorage.getItem(USERNAME_KEY);
}

function saveLogin({ token, username }) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USERNAME_KEY, username);
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USERNAME_KEY);
}

// ---------- Interceptors ----------
// Add the JWT to every request.
axios.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Catch errors in the response and write them to the log.
// On 401 (not logged in / token expired) go to the login page.
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API error:', error.response?.status, error.config?.url, error.message);

    const isAuthRequest = ['/login', '/register'].includes(error.config?.url);
    if (error.response?.status === 401 && !isAuthRequest) {
      logout();
      window.location.href = '/'; // the app shows the login page when there is no token
    }

    return Promise.reject(error);
  }
);

const service = {
  // ---------- Users (JWT) ----------
  register: async (username, password) => {
    const result = await axios.post('/register', { username, password });
    saveLogin(result.data);
    return result.data;
  },

  login: async (username, password) => {
    const result = await axios.post('/login', { username, password });
    saveLogin(result.data);
    return result.data;
  },

  // ---------- Tasks ----------
  getTasks: async () => {
    const result = await axios.get('/items');
    return result.data;
  },

  addTask: async (name) => {
    const result = await axios.post('/items', { name, isComplete: false });
    return result.data;
  },

  setCompleted: async (id, isComplete) => {
    const result = await axios.put(`/items/${id}`, { isComplete });
    return result.data;
  },

  deleteTask: async (id) => {
    await axios.delete(`/items/${id}`);
  },
};

export default service;
