import { Outlet } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

export default function RoleGuard({ allowed }) {
  const { role } = useAuth();

  if (!allowed.includes(role)) {
    return (
      <div style={styles.wrapper}>
        <div style={styles.card}>
          <h2 style={styles.title}>Access Denied</h2>
          <p style={styles.note}>
            This page is only for '{allowed.join(' / ')}' roles.
          </p>
        </div>
      </div>
    );
  }

  return <Outlet />;
}

const styles = {
  wrapper: {
    display: 'flex',
    justifyContent: 'center',
    padding: '60px 20px',
  },
  card: {
    maxWidth: '360px',
    width: '100%',
    padding: '28px',
    textAlign: 'center',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #fecaca',
  },
  title: {
    margin: '0 0 8px',
    fontSize: '18px',
    color: '#dc2626',
  },
  note: {
    margin: 0,
    fontSize: '13px',
    color: '#64748b',
  },
};