from django.urls import path
from .views import (
    DashboardView, DuplicateLeadListView, EmployeePerformanceView,
    FollowUpDetailView, FollowUpListCreateView, LeadActivityListView,
    LeadAssignmentView, LeadDetailView, LeadListCreateView,
    LeadStatusUpdateView, AutoAssignLeadsView, UnassignedLeadListView,
)

urlpatterns = [
    path('leads/', LeadListCreateView.as_view(), name='lead-list-create'),
    path('leads/unassigned/', UnassignedLeadListView.as_view(), name='unassigned-leads'),
    path('leads/auto-assign/', AutoAssignLeadsView.as_view(), name='auto-assign-leads'),
    path('leads/duplicates/', DuplicateLeadListView.as_view(), name='duplicate-leads'),
    path('leads/<int:pk>/', LeadDetailView.as_view(), name='lead-detail'),
    path('leads/<int:pk>/status/', LeadStatusUpdateView.as_view(), name='lead-status-update'),
    path('leads/<int:pk>/assign/', LeadAssignmentView.as_view(), name='lead-assignment'),
    path('leads/<int:pk>/followups/', FollowUpListCreateView.as_view(), name='followup-list-create'),
    path('leads/<int:pk>/followups/<int:followup_id>/', FollowUpDetailView.as_view(), name='followup-detail'),
    path('leads/<int:pk>/activities/', LeadActivityListView.as_view(), name='lead-activity-list'),
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
    path('performance/', EmployeePerformanceView.as_view(), name='employee-performance'),
]
