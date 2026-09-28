import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { register } from '../api/auth';
import { useIsMobile } from '../hooks/useMediaQuery';

export default function Register() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const [values, setValues] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'employee',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const setField = (key) => (e) =>
    setValues((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await register(
        values.username,
        values.email,
        values.password,
        values.confirmPassword,
        values.role
      );
      setSuccess(
        `Account created successfully. Please sign in from the login page.`
      );
      setValues({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'employee',
      });
    } catch (err) {
      setError(err?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.bg}>
      <div style={{ ...styles.card, padding: isMobile ? '28px 20px' : '32px' }}>
        <h2 style={styles.title}>Create Account</h2>
        <p style={styles.subtitle}>Sign up to start</p>

        {error && <div style={styles.errorBanner}>{error}</div>}
        {success && <div style={styles.successBanner}>{success}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Username</label>
            <input
              type="text"
              value={values.username}
              onChange={setField('username')}
              required
              style={styles.input}
              placeholder="Enter username"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              value={values.email}
              onChange={setField('email')}
              required
              style={styles.input}
              placeholder="Enter email"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              value={values.password}
              onChange={setField('password')}
              required
              minLength={1}
              style={styles.input}
              placeholder="Enter password"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Confirm Password</label>
            <input
              type="password"
              value={values.confirmPassword}
              onChange={setField('confirmPassword')}
              required
              style={styles.input}
              placeholder="Re-enter password"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Role</label>
            <select value={values.role} onChange={setField('role')} style={styles.input}>
              <option value="employee">Employee</option>
              <option value="manager">Manager (admin only)</option>
            </select>
          </div>

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'Signing up...' : 'Register'}
          </button>
        </form>

        <div style={styles.footer}>
          Already have an account?{' '}
          <Link to="/login" style={styles.link}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  bg: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
  },
  card: {
    width: '100%',
    maxWidth: '380px',
    padding: '32px',
    borderRadius: '16px',
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.03)',
    boxSizing: 'border-box',
  },
  title: {
    margin: '0 0 8px',
    fontSize: '22px',
    color: '#1e293b',
  },
  subtitle: {
    margin: '0 0 24px',
    fontSize: '14px',
    color: '#64748b',
  },
  errorBanner: {
    padding: '10px 14px',
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    borderRadius: '8px',
    fontSize: '13px',
    marginBottom: '16px',
  },
  successBanner: {
    padding: '10px 14px',
    backgroundColor: '#f0fdf4',
    color: '#16a34a',
    borderRadius: '8px',
    fontSize: '13px',
    marginBottom: '16px',
  },
  field: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    marginBottom: '6px',
    fontSize: '13px',
    color: '#475569',
    fontWeight: 500,
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
    fontFamily: 'inherit',
  },
  button: {
    width: '100%',
    padding: '11px',
    backgroundColor: '#0f172a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontWeight: 500,
    cursor: 'pointer',
    fontSize: '14px',
    marginTop: '8px',
  },
  footer: {
    marginTop: '20px',
    textAlign: 'center',
    fontSize: '13px',
    color: '#64748b',
  },
  link: {
    color: '#2563eb',
    textDecoration: 'none',
    fontWeight: 500,
  },
};