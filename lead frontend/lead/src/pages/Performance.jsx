import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  autoAssignLeads,
  fetchDuplicates,
  fetchPerformance,
  fetchUnassignedLeads,
} from '../api/manager';
import StatusBadge from '../components/StatusBadge';
import { useIsMobile } from '../hooks/useMediaQuery';

function formatBudget(value) {
  if (value === null || value === undefined || value === '') return '—';
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

export default function Performance() {
  const isMobile = useIsMobile();

  const [performance, setPerformance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [unassigned, setUnassigned] = useState([]);

  const [idsInput, setIdsInput] = useState('');
  const [batchSize, setBatchSize] = useState('8');
  const [assigning, setAssigning] = useState(false);
  const [assignResult, setAssignResult] = useState('');

  const [duplicates, setDuplicates] = useState([]);
  const [dupLoading, setDupLoading] = useState(false);
  const [dupScanned, setDupScanned] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.all([fetchPerformance(), fetchUnassignedLeads()])
      .then(([perf, un]) => {
        if (!cancelled) {
          setPerformance(perf);
          setUnassigned(un.results || []);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Failed to load manager data.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleAssign = async (e) => {
    e.preventDefault();
    setError('');
    setAssignResult('');

    const ids = idsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => Number(s))
      .filter((n) => !Number.isNaN(n));

    if (ids.length === 0) {
      setError('Enter at least one employee ID.');
      return;
    }

    setAssigning(true);

    try {
      const res = await autoAssignLeads(ids, Number(batchSize) || 8);
      setAssignResult(
        `Assigned ${res.assigned_count} leads. Remaining unassigned: ${res.remaining_unassigned}.`
      );
      setIdsInput('');
      const fresh = await fetchUnassignedLeads();
      setUnassigned(fresh.results || []);
    } catch (err) {
      setError(err?.message || 'Auto-assign failed.');
    } finally {
      setAssigning(false);
    }
  };

  const handleLoadDuplicates = async () => {
    setDupLoading(true);
    setDupScanned(true);
    setError('');

    try {
      const res = await fetchDuplicates();
      setDuplicates(res.duplicates || []);
    } catch (err) {
      setError(err?.message || 'Failed to load duplicates.');
    } finally {
      setDupLoading(false);
    }
  };

  if (loading) {
    return <div style={styles.center}>Loading manager data...</div>;
  }

  if (error && !performance) {
    return <div style={styles.error}>{error}</div>;
  }

  const employees = performance?.employees || [];
  const employeeOptions = employees
    .map((emp) => `${emp.employee.username} (${emp.employee.id})`)
    .join(', ');

  return (
    <div>
      <h1 style={styles.heading}>Manager Center</h1>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Employee Performance</h2>

        {employees.length === 0 ? (
          <div style={styles.muted}>No employee data found.</div>
        ) : isMobile ? (
          <div style={styles.cardList}>
            {employees.map((emp) => {
              const rate = Number(emp.conversion_rate) || 0;
              const stats = [
                ['Assigned', emp.total_assigned_leads],
                ['New', emp.new],
                ['Contacted', emp.contacted],
                ['Qualified', emp.qualified],
                ['Proposal', emp.proposal_sent],
                ['Converted', emp.converted],
                ['Lost', emp.lost],
                ['Follow-ups', emp.completed_followups],
              ];

              return (
                <div key={emp.employee.id} style={styles.mobileCard}>
                  <div style={styles.mobileCardHead}>
                    <div>
                      <div style={styles.name}>{emp.employee.username}</div>
                      <div style={styles.muted}>
                        {emp.employee.role || 'employee'}
                      </div>
                    </div>
                    <span style={styles.rateValue}>{rate}%</span>
                  </div>
                  <div style={styles.mobileStatGrid}>
                    {stats.map(([label, value]) => (
                      <div key={label} style={styles.mobileStat}>
                        <div style={styles.mobileStatValue}>{value}</div>
                        <div style={styles.muted}>{label}</div>
                      </div>
                    ))}
                  </div>
                  <div style={styles.barTrack}>
                    <div
                      style={{
                        ...styles.barFill,
                        width: `${Math.min(rate, 100)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Employee</th>
                <th style={styles.th}>Assigned</th>
                <th style={styles.th}>New</th>
                <th style={styles.th}>Contacted</th>
                <th style={styles.th}>Qualified</th>
                <th style={styles.th}>Proposal</th>
                <th style={styles.th}>Converted</th>
                <th style={styles.th}>Lost</th>
                <th style={styles.th}>Follow-ups</th>
                <th style={styles.th}>Conv. Rate</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => {
                const rate = Number(emp.conversion_rate) || 0;

                return (
                  <tr key={emp.employee.id} style={styles.row}>
                    <td>
                      <div style={styles.name}>{emp.employee.username}</div>
                      <div style={styles.muted}>
                        {emp.employee.role || 'employee'}
                      </div>
                    </td>
                    <td>{emp.total_assigned_leads}</td>
                    <td>{emp.new}</td>
                    <td>{emp.contacted}</td>
                    <td>{emp.qualified}</td>
                    <td>{emp.proposal_sent}</td>
                    <td>{emp.converted}</td>
                    <td>{emp.lost}</td>
                    <td>{emp.completed_followups}</td>
                    <td>
                      <div style={styles.rateCell}>
                        <span style={styles.rateValue}>{rate}%</span>
                        <div style={styles.barTrack}>
                          <div
                            style={{
                              ...styles.barFill,
                              width: `${Math.min(rate, 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Unassigned leads ({unassigned.length})</h2>

        {unassigned.length === 0 ? (
          <div style={styles.muted}>No unassigned leads.</div>
        ) : isMobile ? (
          <div style={styles.cardList}>
            {unassigned.map((lead) => (
              <div key={lead.id} style={styles.mobileCard}>
                <div style={styles.mobileCardHead}>
                  <Link to={`/leads/${lead.id}`} style={styles.link}>
                    {lead.name}
                  </Link>
                  <StatusBadge status={lead.status} />
                </div>
                {lead.company_name && (
                  <div style={styles.muted}>{lead.company_name}</div>
                )}
                <div style={styles.mobileRow}>
                  <span style={styles.muted}>Email</span>
                  <span>{lead.email}</span>
                </div>
                <div style={styles.mobileRow}>
                  <span style={styles.muted}>Phone</span>
                  <span>{lead.phone || '—'}</span>
                </div>
                <div style={styles.mobileRow}>
                  <span style={styles.muted}>Source</span>
                  <span>{lead.source}</span>
                </div>
                <div style={styles.mobileRow}>
                  <span style={styles.muted}>Budget</span>
                  <span>{formatBudget(lead.budget)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Contact</th>
                <th style={styles.th}>Source</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Budget</th>
              </tr>
            </thead>
            <tbody>
              {unassigned.map((lead) => (
                <tr key={lead.id} style={styles.row}>
                  <td>
                    <Link to={`/leads/${lead.id}`} style={styles.link}>
                      {lead.name}
                    </Link>
                    <div style={styles.muted}>{lead.company_name || '—'}</div>
                  </td>
                  <td>
                    <div>{lead.email}</div>
                    <div style={styles.muted}>{lead.phone || '—'}</div>
                  </td>
                  <td style={styles.muted}>{lead.source}</td>
                  <td>
                    <StatusBadge status={lead.status} />
                  </td>
                  <td>{formatBudget(lead.budget)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Auto-assign leads</h2>
          <form onSubmit={handleAssign} style={styles.form}>
            <input
              type="text"
              value={idsInput}
              onChange={(e) => setIdsInput(e.target.value)}
              placeholder="Employee IDs, comma separated (e.g. 2,3,4)"
              style={styles.input}
            />
            <input
              type="number"
              value={batchSize}
              onChange={(e) => setBatchSize(e.target.value)}
              placeholder="Batch size"
              min="1"
              style={
                isMobile
                  ? { ...styles.input, flex: '1 1 100%' }
                  : { ...styles.input, flex: '0 1 120px' }
              }
            />
            <button type="submit" disabled={assigning} style={styles.assignBtn}>
              {assigning ? 'Distributing...' : 'Distribute'}
            </button>
          </form>

          {assignResult && <div style={styles.success}>{assignResult}</div>}
          <div style={styles.muted}>
            Each employee receives 'batch_size' leads in order. Existing
            assignments are never changed.
          </div>
          {employeeOptions && (
            <div style={styles.muted}>
              Current employees: {employeeOptions}
            </div>
          )}
        </div>

        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Duplicates</h2>
          <button
            onClick={handleLoadDuplicates}
            disabled={dupLoading}
            style={styles.outlineBtn}
          >
            {dupLoading ? 'Checking...' : 'Check duplicates'}
          </button>

          {dupScanned && duplicates.length === 0 && (
            <div style={styles.muted}>No duplicates found.</div>
          )}

          {duplicates.length > 0 &&
            (isMobile ? (
              <div style={styles.cardList}>
                {duplicates.map((d, idx) => (
                  <div key={`${d.lead_id}-${idx}`} style={styles.mobileCard}>
                    <div style={styles.mobileRow}>
                      <span style={styles.muted}>Lead</span>
                      <Link to={`/leads/${d.lead_id}`} style={styles.link}>
                        #{d.lead_id}
                      </Link>
                    </div>
                    <div style={styles.mobileRow}>
                      <span style={styles.muted}>Duplicate of</span>
                      <Link to={`/leads/${d.duplicate_of}`} style={styles.link}>
                        #{d.duplicate_of}
                      </Link>
                    </div>
                    <div style={styles.mobileRow}>
                      <span style={styles.muted}>Matched on</span>
                      <span>{d.matched_on}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Duplicate Lead</th>
                  <th style={styles.th}>Duplicate Of</th>
                  <th style={styles.th}>Matched On</th>
                </tr>
              </thead>
              <tbody>
                {duplicates.map((d, idx) => (
                  <tr key={`${d.lead_id}-${idx}`} style={styles.row}>
                    <td>
                      <Link to={`/leads/${d.lead_id}`} style={styles.link}>
                        Lead #{d.lead_id}
                      </Link>
                    </td>
                    <td>
                      <Link to={`/leads/${d.duplicate_of}`} style={styles.link}>
                        Lead #{d.duplicate_of}
                      </Link>
                    </td>
                    <td style={styles.muted}>{d.matched_on}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            ))}

          {!dupScanned && !dupLoading && (
            <div style={styles.muted}>Click to scan duplicates.</div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  heading: {
    margin: '0 0 20px',
    fontSize: '22px',
    color: '#0f172a',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
    gap: '16px',
    marginBottom: '16px',
  },
  card: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '16px',
    overflowX: 'auto',
  },
  cardTitle: {
    margin: '0 0 14px',
    fontSize: '15px',
    color: '#0f172a',
  },
  form: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginBottom: '10px',
  },
  input: {
    flex: '1 1 200px',
    padding: '9px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
    fontFamily: 'inherit',
  },
  assignBtn: {
    padding: '9px 16px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#0f172a',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  outlineBtn: {
    padding: '9px 16px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#475569',
    fontSize: '13px',
    cursor: 'pointer',
    marginBottom: '12px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '13px',
  },
  th: {
    textAlign: 'left',
    padding: '10px 12px',
    fontSize: '11px',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: '#94a3b8',
    borderBottom: '1px solid #e2e8f0',
    whiteSpace: 'nowrap',
  },
  row: {
    borderBottom: '1px solid #f1f5f9',
  },
  name: {
    fontWeight: 600,
    color: '#0f172a',
  },
  muted: {
    fontSize: '12px',
    color: '#94a3b8',
  },
  link: {
    color: '#2563eb',
    textDecoration: 'none',
    fontWeight: 600,
  },
  rateCell: {
    minWidth: '90px',
  },
  rateValue: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#16a34a',
  },
  barTrack: {
    height: '6px',
    backgroundColor: '#f1f5f9',
    borderRadius: '20px',
    overflow: 'hidden',
    marginTop: '4px',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#16a34a',
    borderRadius: '20px',
  },
  cardList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  mobileCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '14px 16px',
  },
  mobileCardHead: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
    marginBottom: '10px',
  },
  mobileStatGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '8px',
    marginBottom: '8px',
  },
  mobileStat: {
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    padding: '8px 10px',
  },
  mobileStatValue: {
    fontSize: '15px',
    fontWeight: 700,
    color: '#0f172a',
  },
  mobileRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '5px 0',
    fontSize: '13px',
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
    marginBottom: '16px',
  },
  success: {
    padding: '8px 12px',
    backgroundColor: '#f0fdf4',
    color: '#16a34a',
    borderRadius: '8px',
    fontSize: '13px',
    marginBottom: '10px',
  },
};