import { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient, { setAuthToken } from '../api/apiClient'; // Import fungsi baru
import toast from 'react-hot-toast';

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('admin_token'));
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      setAuthToken(token); // Atur header saat token dimuat dari localStorage
      setLoading(true);
      apiClient.get('/admin/me')
        .then(response => {
          setAdmin(response.data);
        })
        .catch(() => {
          localStorage.removeItem('admin_token');
          setToken(null);
          setAdmin(null);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
      setAdmin(null);
    }
  }, [token]);

  const login = async (credentials) => {
    const response = await apiClient.post('/admin/login', credentials);
    const { token: adminToken, admin: adminData } = response.data;
    localStorage.setItem('admin_token', adminToken);
    
    // Langsung atur header Axios untuk permintaan berikutnya
    setAuthToken(adminToken);
    
    setAdmin(adminData);
    setToken(adminToken);
    
    toast.success('Login berhasil!');
    navigate('/');
  };

  const logout = () => {
    apiClient.post('/admin/logout').finally(() => {
      localStorage.removeItem('admin_token');
      setAuthToken(null); // Hapus header saat logout
      setToken(null);
      setAdmin(null);
      toast.success('Anda telah logout.');
      navigate('/login');
    });
  };

  return (
    <AdminAuthContext.Provider value={{ token, admin, login, logout, loading }}>
      {!loading && children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => useContext(AdminAuthContext);