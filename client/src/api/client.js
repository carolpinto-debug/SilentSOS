import axios from 'axios';

// Same-origin in production if you reverse-proxy /api, otherwise point this
// at wherever the server is running. See client/.env.example.
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const client = axios.create({ baseURL: API_URL });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('silentsos_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalizes server error shapes ({ error: "..." }) into a plain message
// string so components can just do `catch (err) { setError(err.message) }`.
client.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.error || err.message || 'Something went wrong. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export default client;
export { API_URL };
