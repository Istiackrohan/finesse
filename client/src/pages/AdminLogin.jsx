import React, { useState } from 'react';
import { Lock, LogIn, Mail } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { adminCredentials, isAdminAuthenticated, loginAdmin } from '../config/auth';

export function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: adminCredentials.email, password: '' });
  const [error, setError] = useState('');
  const from = location.state?.from?.pathname || '/admin';

  if (isAdminAuthenticated()) {
    return <Navigate to="/admin" replace />;
  }

  const submit = (event) => {
    event.preventDefault();
    if (loginAdmin(form.email, form.password)) {
      navigate(from, { replace: true });
      return;
    }
    setError('Invalid admin email or password.');
  };

  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="login-brand">
          <img src="/Logo.jpg" alt="Finesse Auto Studio" />
          <p className="eyebrow">Admin Access</p>
          <h1>Sign in to the studio dashboard</h1>
          <p>Manage messages, schedule requests, revenue snapshots, and operations from the private admin panel.</p>
        </div>

        <form className="login-form" onSubmit={submit}>
          <label>
            Email
            <span>
              <Mail size={18} />
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                required
              />
            </span>
          </label>
          <label>
            Password
            <span>
              <Lock size={18} />
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                placeholder="Enter admin password"
                required
              />
            </span>
          </label>
          {error && <p className="login-error">{error}</p>}
          <button className="primary-btn" type="submit"><LogIn size={18} /> Login</button>
          <p className="login-hint">Temporary password: <strong>finesse123</strong></p>
        </form>
      </section>
    </main>
  );
}
