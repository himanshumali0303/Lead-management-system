from django.contrib.auth.models import User
from rest_framework import serializers

from .models import FollowUp, Lead, LeadActivity


class UserSimpleSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role']

    def get_role(self, obj):
        if obj.is_superuser:
            return 'admin'
        return getattr(getattr(obj, 'profile', None), 'role', 'employee')


class FollowUpSerializer(serializers.ModelSerializer):
    created_by = UserSimpleSerializer(read_only=True)

    class Meta:
        model = FollowUp
        fields = ['id', 'lead', 'follow_up_date', 'note', 'status',
                  'created_by', 'created_at', 'updated_at']
        read_only_fields = ['lead', 'created_by', 'created_at', 'updated_at']

    def validate_follow_up_date(self, value):
        if value is None:
            raise serializers.ValidationError("Follow-up date is required.")
        return value


class LeadActivitySerializer(serializers.ModelSerializer):
    created_by = UserSimpleSerializer(read_only=True)

    class Meta:
        model = LeadActivity
        fields = ['id', 'lead', 'action', 'description', 'created_by', 'created_at']
        read_only_fields = ['lead', 'created_by', 'created_at']


class LeadSerializer(serializers.ModelSerializer):
    assigned_to = UserSimpleSerializer(read_only=True)
    assigned_to_id = serializers.PrimaryKeyRelatedField(
        source='assigned_to',
        queryset=User.objects.all(),
        write_only=True,
        required=False,
        allow_null=True
    )

    class Meta:
        model = Lead
        fields = [
            'id', 'name', 'company_name', 'email', 'phone', 'country',
            'website', 'service_required', 'budget', 'status', 'source',
            'notes', 'assigned_to', 'assigned_to_id', 'created_at', 'updated_at'
        ]

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Name cannot be empty.")
        if len(value) < 2:
            raise serializers.ValidationError("Name must contain at least 2 characters.")
        return value

    def validate_phone(self, value):
        value = value.strip()
        if value and not value.replace('+', '').replace(' ', '').isdigit():
            raise serializers.ValidationError("Phone number must contain only numbers.")
        return value

    def validate_budget(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError("Budget cannot be negative.")
        return value

    def validate_website(self, value):
        value = value.strip()
        if value and not (value.startswith('http://') or value.startswith('https://')):
            raise serializers.ValidationError("Website must start with http:// or https://.")
        return value
