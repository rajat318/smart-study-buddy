import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from './context/ThemeContext';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminProtectedRoute, StudentProtectedRoute } from './routes';
import './index.css';

const LandingPage = lazy(() => import('./components/LandingPage').then((m) => ({ default: m.LandingPage })));
const StudentLogin = lazy(() => import('./components/StudentLogin').then((m) => ({ default: m.StudentLogin })));
const App = lazy(() => import('./App.tsx'));
const AdminLogin = lazy(() => import('./components/AdminLogin').then((m) => ({ default: m.AdminLogin })));
const AdminLayout = lazy(() => import('./components/AdminLayout').then((m) => ({ default: m.AdminLayout })));

const RouteFallback = () => (
  <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 flex items-center justify-center">
    <div className="w-full max-w-2xl space-y-4 animate-pulse">
      <div className="h-8 w-48 rounded-xl bg-slate-200 dark:bg-slate-800 mx-auto" />
      <div className="h-32 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
      <div className="grid grid-cols-3 gap-3">
        <div className="h-20 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
        <div className="h-20 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
        <div className="h-20 rounded-xl bg-slate-200/70 dark:bg-slate-800/70" />
      </div>
    </div>
  </div>
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<StudentLogin />} />
            <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route element={<StudentProtectedRoute />}>
              <Route path="/dashboard" element={<App />} />
            </Route>
            <Route element={<AdminProtectedRoute />}>
              <Route path="/admin/dashboard" element={<AdminLayout />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>
);
