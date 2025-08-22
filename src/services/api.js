import axios from 'axios';

const api = axios.create({
  baseURL: 'https://api.example.com',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const mockLogin = (credentials) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const testUsers = [
        { username: 'admin', password: '123456' },
        { username: 'user', password: '123456' },
        { username: 'test', password: '123456' }
      ];
      
      const user = testUsers.find(u => 
        u.username === credentials.username && u.password === credentials.password
      );
      
      if (user) {
        resolve({
          data: {
            success: true,
            message: 'Giriş başarılı!',
            token: 'mock-jwt-token-' + Date.now(),
            user: {
              id: 1,
              username: user.username,
              email: `${user.username}@example.com`,
              name: user.username.charAt(0).toUpperCase() + user.username.slice(1)
            }
          }
        });
      } else {
        reject({
          response: {
            status: 401,
            data: { message: 'Kullanıcı adı veya şifre hatalı!' }
          }
        });
      }
    }, 1500);
  });
};

export const authAPI = {
  login: (credentials) => mockLogin(credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/profile'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
};

export default api;
