import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadSession = useCallback(async () => {
    const token = localStorage.getItem('unveil_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const [meRes, notifRes] = await Promise.all([
        api.get('/auth/me'),
        api.get('/notifications'),
      ]);
      setUser(meRes.data.user);
      setNotifications(notifRes.data.notifications || []);
      setUnreadCount(notifRes.data.unreadCount || 0);
    } catch (_) {
      localStorage.removeItem('unveil_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    const sock = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      autoConnect: true,
    });
    setSocket(sock);
    return () => sock.disconnect();
  }, []);

  useEffect(() => {
    if (!socket || !user?._id) return;
    socket.emit('join:user', user._id);

    const handleNewNotif = (notif) => {
      setNotifications((prev) => [notif, ...prev]);
      setUnreadCount((c) => c + 1);
    };

    socket.on('notification:new', handleNewNotif);
    return () => socket.off('notification:new', handleNewNotif);
  }, [socket, user]);

  const login = async (emailOrUsername, password) => {
    const res = await api.post('/auth/login', { emailOrUsername, password });
    localStorage.setItem('unveil_token', res.data.token);
    setUser(res.data.user);
    const notifRes = await api.get('/notifications');
    setNotifications(notifRes.data.notifications || []);
    setUnreadCount(notifRes.data.unreadCount || 0);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem('unveil_token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('unveil_token');
    setUser(null);
    setNotifications([]);
    setUnreadCount(0);
  };

  const markNotificationsRead = async () => {
    await api.patch('/notifications/read-all');
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        socket,
        login,
        register,
        logout,
        refreshUser: loadSession,
        notifications,
        unreadCount,
        markNotificationsRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
