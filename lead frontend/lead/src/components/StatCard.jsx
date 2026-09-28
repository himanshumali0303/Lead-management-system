import { useIsMobile } from '../hooks/useMediaQuery';

export default function StatCard({ label, value, bg = '#f1f5f9', color = '#64748b' }) {
  const isMobile = useIsMobile();

  return (
    <div style={styles.card}>
      <span style={{ ...styles.label, backgroundColor: bg, color }}>{label}</span>
      <div style={{ ...styles.value, fontSize: isMobile ? '22px' : '28px' }}>
        {value}
      </div>
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '18px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  label: {
    alignSelf: 'flex-start',
    padding: '3px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
  },
  value: {
    fontSize: '28px',
    fontWeight: 700,
    color: '#0f172a',
    lineHeight: 1,
  },
};