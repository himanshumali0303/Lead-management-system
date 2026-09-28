import { apiGet, apiPost, apiPatch, apiDelete } from './client';

export function fetchLeads(params = {}) {
  return apiGet('/leads/', params);
}

export function fetchLead(id) {
  return apiGet(`/leads/${id}/`);
}

export function createLead(data) {
  return apiPost('/leads/', data);
}

export function updateLead(id, data) {
  return apiPatch(`/leads/${id}/`, data);
}

export function deleteLead(id) {
  return apiDelete(`/leads/${id}/`);
}

export function updateLeadStatus(id, status) {
  return apiPatch(`/leads/${id}/status/`, { status });
}

export function assignLead(id, assigned_to_id) {
  return apiPatch(`/leads/${id}/assign/`, { assigned_to_id });
}

export function fetchFollowUps(id) {
  return apiGet(`/leads/${id}/followups/`);
}

export function createFollowUp(id, data) {
  return apiPost(`/leads/${id}/followups/`, data);
}

export function updateFollowUp(id, followUpId, data) {
  return apiPatch(`/leads/${id}/followups/${followUpId}/`, data);
}

export function deleteFollowUp(id, followUpId) {
  return apiDelete(`/leads/${id}/followups/${followUpId}/`);
}

export function fetchActivities(id) {
  return apiGet(`/leads/${id}/activities/`);
}