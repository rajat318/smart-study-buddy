import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { User } from './types';

const STORAGE_KEY = 'smart-study-buddy-user';

const getStoredUser = (): User | null => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
};

export const StudentProtectedRoute: React.FC = () => {
  const user = getStoredUser();
  return user?.role === 'student' ? <Outlet /> : <Navigate to="/login" replace />;
};

export const AdminProtectedRoute: React.FC = () => {
  const user = getStoredUser();
  return user?.role === 'admin' && user.token ? <Outlet /> : <Navigate to="/admin/login" replace />;
};

