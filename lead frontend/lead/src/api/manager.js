import { apiGet, apiPost } from './client';

export function fetchUnassignedLeads() {
  return apiGet('/leads/unassigned/');
}

export function autoAssignLeads(employeeIds, batchSize) {
  return apiPost('/leads/auto-assign/', {
    employee_ids: employeeIds,
    batch_size: batchSize,
  });
}

export function fetchDuplicates() {
  return apiGet('/leads/duplicates/');
}

export function fetchPerformance() {
  return apiGet('/performance/');
}