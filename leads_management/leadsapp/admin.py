from django.contrib import admin
from .models import FollowUp, Lead, LeadActivity


@admin.register(Lead)
class LeadAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'company_name', 'email', 'phone', 'country',
                    'service_required', 'source', 'budget', 'status',
                    'assigned_to', 'created_at')
    search_fields = ('name', 'company_name', 'email', 'phone', 'country',
                     'service_required', 'source', 'assigned_to__username')
    list_filter = ('status', 'source', 'country', 'service_required',
                   'assigned_to', 'created_at')
    ordering = ('-created_at',)

    def get_readonly_fields(self, request, obj=None):
        # Assignment is deliberately kept out of the admin API workflow:
        # only a logged-in manager may assign leads.
        return ('assigned_to',) if obj else ()


@admin.register(FollowUp)
class FollowUpAdmin(admin.ModelAdmin):
    list_display = ('lead', 'follow_up_date', 'status', 'created_by', 'created_at')
    search_fields = ('lead__name', 'lead__company_name', 'note')
    list_filter = ('status', 'follow_up_date')
    ordering = ('follow_up_date',)


@admin.register(LeadActivity)
class LeadActivityAdmin(admin.ModelAdmin):
    list_display = ('lead', 'action', 'created_by', 'created_at')
    search_fields = ('lead__name', 'action', 'description', 'created_by__username')
    list_filter = ('action', 'created_at')
    ordering = ('-created_at',)
