import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { User } from './types';

const STORAGE_KEY = 'smart-study-buddy-user';

const isJwtValid = (token?: string): boolean => {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof payload.exp !== 'number') return false;
    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
};

const getStoredUser = (): User | null => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as User;
    if (!parsed?.token || !isJwtValid(parsed.token)) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
};

export const StudentProtectedRoute: React.FC = () => {
  const navigate = useNavigate();
  const user = getStoredUser();
  const [verified, setVerified] = useState<boolean>(Boolean(user && user.role === 'student'));

  useEffect(() => {
    if (!user || user.role !== 'student' || !user.token) {
      setVerified(false);
      return;
    }

    let cancelled = false;
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${user.token}` }
    })
      .then((res) => {
        if (cancelled) return;
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem(STORAGE_KEY);
          setVerified(false);
          navigate('/login', { replace: true });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [navigate, user?.token, user?.role]);

  return verified && user?.role === 'student' && isJwtValid(user.token)
    ? <Outlet />
    : <Navigate to="/login" replace />;
};

export const AdminProtectedRoute: React.FC = () => {
  const navigate = useNavigate();
  const user = getStoredUser();
  const [verified, setVerified] = useState<boolean>(Boolean(user && user.role === 'admin'));

  useEffect(() => {
    if (!user || user.role !== 'admin' || !user.token) {
      setVerified(false);
      return;
    }

    let cancelled = false;
    fetch('/api/auth/admin/me', {
      headers: { Authorization: `Bearer ${user.token}` }
    })
      .then((res) => {
        if (cancelled) return;
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem(STORAGE_KEY);
          setVerified(false);
          navigate('/admin/login', { replace: true });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [navigate, user?.token, user?.role]);

  return verified && user?.role === 'admin' && isJwtValid(user.token)
    ? <Outlet />
    : <Navigate to="/admin/login" replace />;
};
