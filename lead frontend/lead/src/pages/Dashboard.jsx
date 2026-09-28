import { useEffect, useState } from 'react';

import { fetchDashboard } from '../api/dashboard';
import { fetchPerformance } from '../api/manager';
import { useAuth } from '../context/AuthContext';
import { useIsMobile } from '../hooks/useMediaQuery';
import StatCard from '../components/StatCard';
import { STATUS_COLORS } from '../utils/constants';

const TOTAL_COLOR = { bg: '#eef2ff', color: '#4f46e5' };

export default function Dashboard() {
  const { isManager } = useAuth();
  const isMobile = useIsMobile();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [perf, setPerf] = useState(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all([fetchDashboard(), fetchPerformance()])
      .then(([dash, performance]) => {
        if (cancelled) return;
        setData(dash);
        setPerf(performance);
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Something went wrong');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <div style={styles.center}>Loading dashboard...</div>;
  }

  if (error) {
    return <div style={styles.error}>{error}</div>;
  }

  if (!data) {
    return <div style={styles.center}>No data available.</div>;
  }

  const cards = [
    {
      label: 'Total Leads',
      value: data.total_leads,
      bg: TOTAL_COLOR.bg,
      color: TOTAL_COLOR.color,
    },
    { label: 'New', value: data.new_leads, ...STATUS_COLORS.New },
    { label: 'Contacted', value: data.contacted, ...STATUS_COLORS.Contacted },
    { label: 'Qualified', value: data.qualified, ...STATUS_COLORS.Qualified },
    {
      label: 'Proposal Sent',
      value: data.proposal_sent,
      ...STATUS_COLORS['Proposal Sent'],
    },
    { label: 'Converted', value: data.converted, ...STATUS_COLORS.Converted },
    { label: 'Lost', value: data.lost, ...STATUS_COLORS.Lost },
  ];

  const rate = Number(data.conversion_rate) || 0;
  const me = perf?.employees?.[0];
  const total = data.total_leads || 1;

  const statusBars = [
    { label: 'New', value: data.new_leads, meta: STATUS_COLORS.New },
    { label: 'Contacted', value: data.contacted, meta: STATUS_COLORS.Contacted },
    { label: 'Qualified', value: data.qualified, meta: STATUS_COLORS.Qualified },
    {
      label: 'Proposal Sent',
      value: data.proposal_sent,
      meta: STATUS_COLORS['Proposal Sent'],
    },
    { label: 'Converted', value: data.converted, meta: STATUS_COLORS.Converted },
    { label: 'Lost', value: data.lost, meta: STATUS_COLORS.Lost },
  ];

  return (
    <div>
      <h1 style={{ ...styles.heading, fontSize: isMobile ? '20px' : '24px' }}>
        Dashboard
      </h1>

      <div
        style={{
          ...styles.grid,
          gap: isMobile ? '10px' : '14px',
          gridTemplateColumns: isMobile
            ? 'repeat(auto-fill, minmax(140px, 1fr))'
            : 'repeat(auto-fill, minmax(170px, 1fr))',
        }}
      >
        {cards.map((card) => (
          <StatCard
            key={card.label}
            label={card.label}
            value={card.value}
            bg={card.bg}
            color={card.color}
          />
        ))}
      </div>

      <div
        style={{ ...styles.rateCard, padding: isMobile ? '16px' : '20px' }}
      >
        <div style={styles.rateHeader}>
          <span style={styles.rateLabel}>Conversion Rate</span>
          <span style={styles.rateValue}>{rate}%</span>
        </div>
        <div style={styles.barTrack}>
          <div
            style={{
              ...styles.barFill,
              width: `${Math.min(rate, 100)}%`,
            }}
          />
        </div>
        <p style={styles.rateNote}>
          {data.converted} out of {data.total_leads} leads converted
        </p>
      </div>

      <div
        style={{ ...styles.rateCard, padding: isMobile ? '16px' : '20px' }}
      >
        <div style={styles.rateHeader}>
          <span style={styles.rateLabel}>Leads by Status</span>
        </div>
        <div style={styles.statusList}>
          {statusBars.map((s) => {
            const width = Math.round((s.value / total) * 100);

            return (
              <div key={s.label} style={styles.statusRow}>
                <div style={styles.statusHead}>
                  <span style={styles.statusLabel}>{s.label}</span>
                  <span style={styles.statusCount}>
                    {s.value} ({width}%)
                  </span>
                </div>
                <div style={styles.statusTrack}>
                  <div
                    style={{
                      ...styles.statusFill,
                      width: `${width}%`,
                      backgroundColor: s.meta?.color || '#2563eb',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {!isManager && me ? (
        <div
        style={{ ...styles.rateCard, padding: isMobile ? '16px' : '20px' }}
      >
          <div style={styles.rateHeader}>
            <span style={styles.rateLabel}>My Performance</span>
            <span style={styles.rateValue}>
              {Number(me.conversion_rate) || 0}%
            </span>
          </div>
          <div
            style={{ ...styles.statsRow, gap: isMobile ? '16px' : '24px' }}
          >
            <div style={styles.statItem}>
              <div style={styles.statValue}>{me.total_assigned_leads}</div>
              <div style={styles.statLabel}>Assigned</div>
            </div>
            <div style={styles.statItem}>
              <div style={styles.statValue}>{me.converted}</div>
              <div style={styles.statLabel}>Converted</div>
            </div>
            <div style={styles.statItem}>
              <div style={styles.statValue}>{me.completed_followups}</div>
              <div style={styles.statLabel}>Follow-ups</div>
            </div>
            <div style={styles.statItem}>
              <div style={styles.statValue}>{me.lost}</div>
              <div style={styles.statLabel}>Lost</div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const styles = {
  heading: {
    margin: '0 0 20px',
    fontSize: '24px',
    color: '#0f172a',
  },
  center: {
    padding: '60px 0',
    textAlign: 'center',
    color: '#64748b',
    fontSize: '14px',
  },
  error: {
    padding: '10px 14px',
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    borderRadius: '8px',
    fontSize: '13px',
    maxWidth: '640px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
    gap: '14px',
    marginBottom: '24px',
  },
  rateCard: {
    maxWidth: '640px',
    padding: '20px',
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    marginBottom: '16px',
  },
  rateHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  rateLabel: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#0f172a',
  },
  rateValue: {
    fontSize: '16px',
    fontWeight: 700,
    color: '#16a34a',
  },
  barTrack: {
    height: '10px',
    backgroundColor: '#f1f5f9',
    borderRadius: '20px',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#16a34a',
    borderRadius: '20px',
    transition: 'width 0.4s ease',
  },
  rateNote: {
    margin: '12px 0 0',
    fontSize: '13px',
    color: '#94a3b8',
  },
  statusList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  statusRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
  statusHead: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: '13px',
    fontWeight: 500,
    color: '#475569',
  },
  statusCount: {
    fontSize: '12px',
    color: '#94a3b8',
  },
  statusTrack: {
    height: '8px',
    backgroundColor: '#f1f5f9',
    borderRadius: '20px',
    overflow: 'hidden',
  },
  statusFill: {
    height: '100%',
    borderRadius: '20px',
    transition: 'width 0.4s ease',
  },
  statsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '24px',
    marginTop: '12px',
  },
  statItem: {
    textAlign: 'center',
  },
  statValue: {
    fontSize: '20px',
    fontWeight: 700,
    color: '#0f172a',
  },
  statLabel: {
    fontSize: '12px',
    color: '#94a3b8',
  },
};