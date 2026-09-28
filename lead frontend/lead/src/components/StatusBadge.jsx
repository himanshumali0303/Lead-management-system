import { STATUS_COLORS } from '../utils/constants';

export default function StatusBadge({ status }) {
  const meta = STATUS_COLORS[status] || { bg: '#f1f5f9', color: '#64748b' };

  return (
    <span style={{ ...styles.badge, backgroundColor: meta.bg, color: meta.color }}>
      {status}
    </span>
  );
}

const styles = {
  badge: {
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
    whiteSpace: 'nowrap',
  },
};