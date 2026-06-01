import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form.username, form.email, form.password);
      navigate('/feed');
    } catch (err) {
      const errs = err.response?.data?.errors;
      setError(errs ? errs[0].msg : err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand"><span className="brand-dot" />InfoHub</div>
        <div className="auth-header">
          <Link to="/" className="auth-back">← Back</Link>
          <h2>Create your account</h2>
          <p>Free forever. No credit card needed.</p>
        </div>
        <form onSubmit={handleSubmit}>
          {error && <div className="form-error">{error}</div>}
          <div className="field">
            <label>Username</label>
            <input
              type="text" value={form.username} placeholder="john_doe"
              onChange={set('username')} required autoComplete="username"
            />
          </div>
          <div className="field">
            <label>Email</label>
            <input
              type="email" value={form.email} placeholder="you@example.com"
              onChange={set('email')} required autoComplete="email"
            />
          </div>
          <div className="field">
            <label>Password</label>
            <input
              type="password" value={form.password} placeholder="Min 8 chars, A-Z, a-z, 0-9"
              onChange={set('password')} required autoComplete="new-password"
            />
          </div>
          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}
