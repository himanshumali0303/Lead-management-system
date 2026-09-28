import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={styles.wrapper}>
      <h1 style={styles.code}>404</h1>
      <p style={styles.note}>Page not found.</p>
      <Link to="/" style={styles.link}>
        Go to Dashboard
      </Link>
    </div>
  );
}

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
  },
  code: {
    margin: '0 0 8px',
    fontSize: '48px',
    color: '#0f172a',
  },
  note: {
    margin: '0 0 16px',
    fontSize: '14px',
    color: '#64748b',
  },
  link: {
    fontSize: '14px',
    fontWeight: 500,
    color: '#2563eb',
    textDecoration: 'none',
  },
};