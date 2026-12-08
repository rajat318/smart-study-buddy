import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ThemeProvider } from './context/ThemeContext';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLogin } from './components/AdminLogin';
import { AdminLayout } from './components/AdminLayout';
import { LandingPage } from './components/LandingPage';
import { StudentLogin } from './components/StudentLogin';
import { AdminProtectedRoute, StudentProtectedRoute } from './routes';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<StudentLogin />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route element={<StudentProtectedRoute />}>
            <Route path="/dashboard" element={<App />} />
          </Route>
          <Route element={<AdminProtectedRoute />}>
            <Route path="/admin/dashboard" element={<AdminLayout />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);

