export const STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal Sent',
  'Converted',
  'Lost',
];

export const SOURCES = [
  'Website',
  'Referral',
  'Social Media',
  'Cold Call',
  'Email',
  'Advertisement',
  'Other',
];

export const ROLES = ['admin', 'manager', 'employee'];

export const ROLE_LABELS = {
  admin: 'Admin',
  manager: 'Manager',
  employee: 'Employee',
};

export const FOLLOWUP_STATUSES = ['Pending', 'Completed', 'Cancelled'];

export const FOLLOWUP_COLORS = {
  Pending: { bg: '#fff7ed', color: '#ea580c' },
  Completed: { bg: '#f0fdf4', color: '#16a34a' },
  Cancelled: { bg: '#fef2f2', color: '#dc2626' },
};

export const STATUS_COLORS = {
  New: { bg: '#eff6ff', color: '#2563eb' },
  Contacted: { bg: '#f5f3ff', color: '#7c3aed' },
  Qualified: { bg: '#fefce8', color: '#ca8a04' },
  'Proposal Sent': { bg: '#fff7ed', color: '#ea580c' },
  Converted: { bg: '#f0fdf4', color: '#16a34a' },
  Lost: { bg: '#fef2f2', color: '#dc2626' },
};

export const ROLE_BADGE = {
  admin: { bg: '#f5f3ff', color: '#7c3aed' },
  manager: { bg: '#eff6ff', color: '#2563eb' },
  employee: { bg: '#f1f5f9', color: '#64748b' },
};