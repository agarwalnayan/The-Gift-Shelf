import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('tgs_token');

  if (!config.headers) {
    config.headers = {};
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Double-submit CSRF: echo the readable csrfToken cookie on
  // state-changing requests (the backend exempts public auth routes).
  const method = (config.method || 'get').toUpperCase();
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const csrfCookie = document.cookie
      .split('; ')
      .find((row) => row.startsWith('csrfToken='));
    const csrfToken = csrfCookie ? decodeURIComponent(csrfCookie.split('=')[1]) : '';
    if (csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }
  }

  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
    delete config.headers['content-type'];
  } else {
    config.headers['Content-Type'] = 'application/json';
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      const isAuthAttempt = /\/(login|register|forgot-password|reset-password)/.test(url);
      localStorage.removeItem('tgs_token');
      if (!isAuthAttempt) {
        window.dispatchEvent(new Event('tgs:auth-expired'));
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
