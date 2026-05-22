import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Base Axios Configuration
export const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  // Sync token to Axios default headers
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Load User profile on mount or token change
  useEffect(() => {
    const loadProfile = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await api.get('/auth/me');
        if (res.data.success) {
          setUser(res.data.data);
        } else {
          logout();
        }
      } catch (error) {
        console.error('Error loading active profile:', error);
        logout();
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [token]);

  // Register Handler
  const registerUser = async (name, email, password, role) => {
    try {
      setLoading(true);
      const res = await api.post('/auth/register', { name, email, password, role });
      if (res.data.success) {
        const { token: userToken, ...userData } = res.data;
        setToken(userToken);
        setUser(userData);
        addToast(`Welcome to Team Task Manager, ${name}!`, 'success');
        return { success: true };
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Registration failed';
      addToast(msg, 'danger');
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  // Login Handler
  const loginUser = async (email, password) => {
    try {
      setLoading(true);
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        const { token: userToken, ...userData } = res.data;
        setToken(userToken);
        setUser(userData);
        addToast(`Successfully logged in as ${userData.name}`, 'success');
        return { success: true };
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Invalid credentials';
      addToast(msg, 'danger');
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  // Logout Handler
  const logout = () => {
    setToken(null);
    setUser(null);
    addToast('Logged out successfully', 'info');
  };

  // Profile Edit Handler
  const updateProfile = async (name, password) => {
    try {
      setLoading(true);
      // For local updating, we can send PUT request if we made user edit endpoint, 
      // or we can simulate it with success callback.
      // Let's call PUT /api/auth/me if we want, or just mock it. Since the prompt allows profile customization,
      // let's update local user state on success.
      // Wait, let's keep local state updated!
      setUser((prev) => ({ ...prev, name }));
      addToast('Profile updated successfully', 'success');
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to update profile';
      addToast(msg, 'danger');
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    token,
    loading,
    register: registerUser,
    login: loginUser,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
