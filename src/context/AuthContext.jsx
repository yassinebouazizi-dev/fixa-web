// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  // Load saved user from localStorage if exists
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('fixa_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Dark mode state with localStorage persistence
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('fixa_theme') === 'sombre';
    } catch {
      return false;
    }
  });

  const [notifications, setNotifications] = useState([]);
  const [unreadNotifsCount, setUnreadNotifsCount] = useState(0);

  // Apply dark mode class to html document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('fixa_theme', 'sombre');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('fixa_theme', 'clair');
    }
  }, [darkMode]);

  // Sync user to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('fixa_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('fixa_user');
    }
  }, [user]);

  // Load user notifications when logged in
  useEffect(() => {
    if (user && user.id) {
      api.getNotifications(user.id)
        .then(data => {
          if (Array.isArray(data)) {
            setNotifications(data);
            setUnreadNotifsCount(data.filter(n => !n.lu).length);
          }
        })
        .catch(() => {});
    } else {
      setNotifications([]);
      setUnreadNotifsCount(0);
    }
  }, [user]);

  const login = async (loginInput, password) => {
    const res = await api.login(loginInput, password);
    setUser(res.user);
    if (res.user.preferences?.theme) {
      setDarkMode(res.user.preferences.theme === 'sombre');
    }
    return res.user;
  };

  const logout = () => {
    setUser(null);
  };

  const register = async (formData) => {
    const res = await api.register(formData);
    if (res.user && res.user.role === 'client') {
      setUser(res.user);
    }
    return res;
  };

  const updateProfile = async (updates) => {
    if (!user) return;
    const updated = await api.updateUser(user.id, updates);
    setUser(prev => ({ ...prev, ...updated }));
  };

  const toggleTheme = () => {
    setDarkMode(prev => {
      const next = !prev;
      if (user) {
        updateProfile({
          preferences: {
            ...user.preferences,
            theme: next ? 'sombre' : 'clair'
          }
        });
      }
      return next;
    });
  };

  return (
    <AuthContext.Provider value={{
      user,
      darkMode,
      toggleTheme,
      notifications,
      unreadNotifsCount,
      login,
      logout,
      register,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
