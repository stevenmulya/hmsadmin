import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  withCredentials: true,
  headers: { 'Accept': 'application/json' }
});

// Interceptor untuk secara otomatis melampirkan token dari localStorage
// Berguna saat me-refresh halaman.
apiClient.interceptors.request.use(config => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => Promise.reject(error));

// Fungsi ini memungkinkan kita untuk mengatur header secara dinamis
// segera setelah login, tanpa perlu me-refresh halaman.
export const setAuthToken = (token) => {
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common['Authorization'];
  }
};

export default apiClient;