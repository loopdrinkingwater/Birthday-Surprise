/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { authService } from './services/authService';
import { AdminUser } from './types/builder';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminLogin } from './pages/AdminLogin';
import { PublicSite } from './pages/PublicSite';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-center text-white">
          <h1 className="text-2xl font-semibold">Something went wrong</h1>
          <p className="mt-2 max-w-md text-sm text-slate-400">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-medium text-white"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let cancelled = false;
    authService
      .getCurrentAdmin()
      .then((user) => {
        if (!cancelled) setAdminUser(user);
      })
      .finally(() => {
        if (!cancelled) setCheckingAuth(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route
            path="/admin/login"
            element={
              checkingAuth ? (
                <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
                  Checking session...
                </div>
              ) : adminUser ? (
                <Navigate to="/admin" replace />
              ) : (
                <AdminLogin onAuthenticated={setAdminUser} />
              )
            }
          />

          <Route
            path="/admin/*"
            element={
              checkingAuth ? (
                <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
                  Verifying admin access...
                </div>
              ) : adminUser ? (
                <AdminDashboard user={adminUser} onSignedOut={() => setAdminUser(null)} />
              ) : (
                <Navigate to="/admin/login" replace />
              )
            }
          />

          <Route path="/:slug" element={<PublicSite />} />
          <Route path="/" element={<PublicSite />} />
        </Routes>
      </BrowserRouter>
    </AppErrorBoundary>
  );
}
