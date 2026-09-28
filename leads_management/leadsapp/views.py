from decimal import Decimal, InvalidOperation

from django.contrib.auth.models import User
from django.core.paginator import Paginator
from django.db.models import Q, Count
from django.utils.dateparse import parse_date

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .models import Lead, FollowUp, LeadActivity
from .serializers import (
    LeadSerializer,
    FollowUpSerializer,
    LeadActivitySerializer,
    UserSimpleSerializer,
)


def get_role(user):
    if user.is_superuser:
        return "admin"

    if hasattr(user, "profile"):
        return user.profile.role

    return "employee"


def is_manager(user):
    return get_role(user) in ("manager", "admin")


def is_admin(user):
    return get_role(user) == "admin"


def duplicate_lead(lead_data, exclude_id=None):
    email = (lead_data.get("email") or "").strip().lower()
    phone = (lead_data.get("phone") or "").strip()

    leads = Lead.objects.all()

    if exclude_id:
        leads = leads.exclude(pk=exclude_id)

    if email:
        existing_lead = leads.filter(email__iexact=email).first()

        if existing_lead:
            return existing_lead, "email"

    if phone:
        normalized_phone = phone.replace("+", "").replace(" ", "").replace("-", "")

        for lead in leads.exclude(phone=""):
            existing_phone = lead.phone.replace("+", "").replace(" ", "").replace("-", "")

            if existing_phone == normalized_phone:
                return lead, "phone"

    return None, None


def duplicate_response(lead, field):
    return Response({
        "error": "Duplicate lead detected.",
        "duplicate_field": field,
        "existing_lead": {
            "id": lead.id,
            "name": lead.name,
            "email": lead.email,
            "phone": lead.phone,
        }
    }, status=status.HTTP_409_CONFLICT)


class LeadListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        leads = Lead.objects.select_related("assigned_to").all().order_by("-created_at")

        search = request.query_params.get("search")

        if search:
            leads = leads.filter(
                Q(name__icontains=search) |
                Q(company_name__icontains=search) |
                Q(email__icontains=search) |
                Q(phone__icontains=search) |
                Q(country__icontains=search) |
                Q(service_required__icontains=search) |
                Q(source__icontains=search)
            )

        status_value = request.query_params.get("status")
        if status_value:
            leads = leads.filter(status__iexact=status_value)

        country = request.query_params.get("country")
        if country:
            leads = leads.filter(country__iexact=country)

        source = request.query_params.get("source")
        if source:
            leads = leads.filter(source__iexact=source)

        service = request.query_params.get("service")
        if service:
            leads = leads.filter(service_required__icontains=service)

        assigned_to = request.query_params.get("assigned_to")
        if assigned_to:
            leads = leads.filter(assigned_to__username__iexact=assigned_to)

        budget_min = request.query_params.get("budget_min")
        if budget_min:
            try:
                minimum_budget = Decimal(budget_min)
                leads = leads.filter(budget__gte=minimum_budget)
            except InvalidOperation:
                return Response(
                    {"error": "budget_min must be a valid number."},
                    status=status.HTTP_400_BAD_REQUEST
                )

        budget_max = request.query_params.get("budget_max")
        if budget_max:
            try:
                maximum_budget = Decimal(budget_max)
                leads = leads.filter(budget__lte=maximum_budget)
            except InvalidOperation:
                return Response(
                    {"error": "budget_max must be a valid number."},
                    status=status.HTTP_400_BAD_REQUEST
                )

        created_from = request.query_params.get("created_from")
        if created_from:
            parsed_date = parse_date(created_from)

            if not parsed_date:
                return Response(
                    {"error": "created_from must be YYYY-MM-DD."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            leads = leads.filter(created_at__date__gte=parsed_date)

        created_to = request.query_params.get("created_to")
        if created_to:
            parsed_date = parse_date(created_to)

            if not parsed_date:
                return Response(
                    {"error": "created_to must be YYYY-MM-DD."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            leads = leads.filter(created_at__date__lte=parsed_date)

        page_size = request.query_params.get("page_size", 100)

        try:
            page_size = int(page_size)

            if page_size < 1:
                raise ValueError

        except (ValueError, TypeError):
            return Response(
                {"error": "page_size must be a positive integer."},
                status=status.HTTP_400_BAD_REQUEST
            )

        paginator = Paginator(leads, page_size)
        page_number = request.query_params.get("page")
        page = paginator.get_page(page_number)

        return Response({
            "count": paginator.count,
            "total_pages": paginator.num_pages,
            "current_page": page.number,
            "next_page": page.next_page_number() if page.has_next() else None,
            "previous_page": page.previous_page_number() if page.has_previous() else None,
            "results": LeadSerializer(page, many=True).data
        })

    def post(self, request):
        duplicate, field = duplicate_lead(request.data)

        if duplicate:
            return duplicate_response(duplicate, field)

        serializer = LeadSerializer(data=request.data)

        if serializer.is_valid():
            lead = serializer.save()

            LeadActivity.objects.create(
                lead=lead,
                action="Lead Created",
                description="Lead was created.",
                created_by=request.user
            )

            return Response(
                LeadSerializer(lead).data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class LeadDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        try:
            return Lead.objects.select_related("assigned_to").get(pk=pk)
        except Lead.DoesNotExist:
            return None

    def get(self, request, pk):
        lead = self.get_object(pk)

        if not lead:
            return Response(
                {"error": "Lead not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response(LeadSerializer(lead).data)

    def put(self, request, pk):
        return self.update_lead(request, pk, partial=False)

    def patch(self, request, pk):
        return self.update_lead(request, pk, partial=True)

    def update_lead(self, request, pk, partial):
        lead = self.get_object(pk)

        if not lead:
            return Response(
                {"error": "Lead not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        duplicate, field = duplicate_lead(
            request.data,
            exclude_id=lead.id
        )

        if duplicate:
            return duplicate_response(duplicate, field)

        old_status = lead.status

        serializer = LeadSerializer(
            lead,
            data=request.data,
            partial=partial
        )

        if serializer.is_valid():
            lead = serializer.save()

            LeadActivity.objects.create(
                lead=lead,
                action="Lead Updated",
                description="Lead details were updated.",
                created_by=request.user
            )

            if old_status != lead.status:
                LeadActivity.objects.create(
                    lead=lead,
                    action="Status Changed",
                    description=f"Status changed from {old_status} to {lead.status}.",
                    created_by=request.user
                )

            return Response(LeadSerializer(lead).data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk):
        if get_role(request.user) == "employee":
            return Response(
                {"error": "Employees cannot delete leads."},
                status=status.HTTP_403_FORBIDDEN
            )

        lead = self.get_object(pk)

        if not lead:
            return Response(
                {"error": "Lead not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        lead.delete()

        return Response({
            "message": "Lead deleted successfully."
        })


class LeadStatusUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        try:
            lead = Lead.objects.get(pk=pk)
        except Lead.DoesNotExist:
            return Response(
                {"error": "Lead not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        new_status = request.data.get("status")

        choices = Lead.STATUS_CHOICES

        if choices and isinstance(choices[0], (tuple, list)):
            valid_statuses = [choice[0] for choice in choices]
        else:
            valid_statuses = list(choices)

        if new_status not in valid_statuses:
            return Response(
                {
                    "error": "Invalid status.",
                    "allowed_statuses": valid_statuses
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        old_status = lead.status
        lead.status = new_status
        lead.save()

        LeadActivity.objects.create(
            lead=lead,
            action="Status Changed",
            description=f"Status changed from {old_status} to {new_status}.",
            created_by=request.user
        )

        return Response(LeadSerializer(lead).data)


class LeadAssignmentView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if not is_manager(request.user):
            return Response(
                {"error": "Only managers can assign leads."},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            lead = Lead.objects.get(pk=pk)
        except Lead.DoesNotExist:
            return Response(
                {"error": "Lead not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        user_id = request.data.get("assigned_to_id")

        if user_id in [None, ""]:
            lead.assigned_to = None
            lead.save()

            LeadActivity.objects.create(
                lead=lead,
                action="Lead Unassigned",
                description="Lead was unassigned.",
                created_by=request.user
            )

            return Response(LeadSerializer(lead).data)

        try:
            assigned_user = User.objects.get(pk=user_id)

            if get_role(assigned_user) != "employee":
                raise User.DoesNotExist

        except (User.DoesNotExist, ValueError, TypeError):
            return Response(
                {"error": "Assigned user must be an employee."},
                status=status.HTTP_400_BAD_REQUEST
            )

        lead.assigned_to = assigned_user
        lead.save()

        LeadActivity.objects.create(
            lead=lead,
            action="Lead Assigned",
            description=f"Lead assigned to {assigned_user.username}.",
            created_by=request.user
        )

        return Response(LeadSerializer(lead).data)


class UnassignedLeadListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_manager(request.user):
            return Response(
                {"error": "Only managers can access unassigned leads."},
                status=status.HTTP_403_FORBIDDEN
            )

        leads = Lead.objects.filter(
            assigned_to__isnull=True
        ).order_by("id")

        return Response({
            "count": leads.count(),
            "results": LeadSerializer(leads, many=True).data
        })


class AutoAssignLeadsView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not is_manager(request.user):
            return Response(
                {"error": "Only managers can distribute leads."},
                status=status.HTTP_403_FORBIDDEN
            )

        employee_ids = request.data.get("employee_ids", [])
        batch_size = request.data.get("batch_size", 8)

        if not isinstance(employee_ids, list) or not employee_ids:
            return Response(
                {"error": "employee_ids must be a non-empty list."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            batch_size = int(batch_size)

            if batch_size < 1:
                raise ValueError

        except (ValueError, TypeError):
            return Response(
                {"error": "batch_size must be a positive integer."},
                status=status.HTTP_400_BAD_REQUEST
            )

        employees = list(
            User.objects.filter(id__in=employee_ids)
        )

        valid_employees = []

        for employee in employees:
            if get_role(employee) == "employee":
                valid_employees.append(employee)

        if len(valid_employees) != len(set(employee_ids)):
            return Response(
                {"error": "employee_ids must contain only valid employee users."},
                status=status.HTTP_400_BAD_REQUEST
            )

        unassigned_leads = list(
            Lead.objects.filter(
                assigned_to__isnull=True
            ).order_by("id")
        )

        assignments = []
        current_index = 0

        for employee in valid_employees:
            start_index = current_index
            end_index = current_index + batch_size

            employee_leads = unassigned_leads[start_index:end_index]

            if not employee_leads:
                break

            lead_ids = []

            for lead in employee_leads:
                lead.assigned_to = employee
                lead.save()

                lead_ids.append(lead.id)

                LeadActivity.objects.create(
                    lead=lead,
                    action="Lead Assigned",
                    description=f"Lead assigned to {employee.username} by bulk distribution.",
                    created_by=request.user
                )

            assignments.append({
                "employee": UserSimpleSerializer(employee).data,
                "lead_ids": lead_ids,
                "count": len(employee_leads)
            })

            current_index = end_index

        return Response({
            "message": "Unassigned leads distributed successfully.",
            "assigned_count": current_index,
            "remaining_unassigned": len(unassigned_leads) - current_index,
            "assignments": assignments
        })


class DuplicateLeadListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        duplicates = []
        seen_emails = {}
        seen_phones = {}

        leads = Lead.objects.order_by("id").only(
            "id", "email", "phone"
        )

        for lead in leads:
            email = lead.email.strip().lower()

            if lead.phone:
                phone = lead.phone.replace("+", "").replace(" ", "").replace("-", "")
            else:
                phone = ""

            duplicate_of = None
            matched_field = None

            if email in seen_emails:
                duplicate_of = seen_emails[email]
                matched_field = "email"

            elif phone and phone in seen_phones:
                duplicate_of = seen_phones[phone]
                matched_field = "phone"

            if duplicate_of:
                duplicates.append({
                    "lead_id": lead.id,
                    "duplicate_of": duplicate_of,
                    "matched_on": matched_field
                })
            else:
                seen_emails[email] = lead.id

                if phone:
                    seen_phones[phone] = lead.id

        return Response({
            "count": len(duplicates),
            "duplicates": duplicates
        })


class FollowUpListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            lead = Lead.objects.get(pk=pk)
        except Lead.DoesNotExist:
            return Response(
                {"error": "Lead not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        followups = lead.followups.select_related("created_by").all()

        return Response(
            FollowUpSerializer(followups, many=True).data
        )

    def post(self, request, pk):
        try:
            lead = Lead.objects.get(pk=pk)
        except Lead.DoesNotExist:
            return Response(
                {"error": "Lead not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = FollowUpSerializer(data=request.data)

        if serializer.is_valid():
            followup = serializer.save(
                lead=lead,
                created_by=request.user
            )

            LeadActivity.objects.create(
                lead=lead,
                action="Follow-up Added",
                description="A new follow-up was scheduled.",
                created_by=request.user
            )

            return Response(
                FollowUpSerializer(followup).data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class FollowUpDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, followup_id):
        try:
            return FollowUp.objects.get(
                pk=followup_id,
                lead_id=pk
            )
        except FollowUp.DoesNotExist:
            return None

    def patch(self, request, pk, followup_id):
        followup = self.get_object(pk, followup_id)

        if not followup:
            return Response(
                {"error": "Follow-up not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = FollowUpSerializer(
            followup,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            followup = serializer.save()

            LeadActivity.objects.create(
                lead=followup.lead,
                action="Follow-up Updated",
                description="Follow-up details were updated.",
                created_by=request.user
            )

            return Response(
                FollowUpSerializer(followup).data
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def delete(self, request, pk, followup_id):
        if get_role(request.user) == "employee":
            return Response(
                {"error": "Employees cannot delete follow-ups."},
                status=status.HTTP_403_FORBIDDEN
            )

        followup = self.get_object(pk, followup_id)

        if not followup:
            return Response(
                {"error": "Follow-up not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        followup.delete()

        return Response({
            "message": "Follow-up deleted successfully."
        })


class LeadActivityListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            lead = Lead.objects.get(pk=pk)
        except Lead.DoesNotExist:
            return Response(
                {"error": "Lead not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        activities = lead.activities.select_related("created_by").all()

        return Response(
            LeadActivitySerializer(activities, many=True).data
        )


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        total_leads = Lead.objects.count()

        status_counts = (
            Lead.objects
            .values("status")
            .annotate(count=Count("id"))
        )

        counts = {}

        for item in status_counts:
            counts[item["status"]] = item["count"]

        converted = counts.get("Converted", 0)

        if total_leads:
            conversion_rate = round(
                converted / total_leads * 100,
                2
            )
        else:
            conversion_rate = 0

        return Response({
            "total_leads": total_leads,
            "new_leads": counts.get("New", 0),
            "contacted": counts.get("Contacted", 0),
            "qualified": counts.get("Qualified", 0),
            "proposal_sent": counts.get("Proposal Sent", 0),
            "converted": converted,
            "lost": counts.get("Lost", 0),
            "conversion_rate": conversion_rate
        })


class EmployeePerformanceView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user_role = get_role(request.user)

        if user_role == "employee":
            employees = [request.user]
        else:
            employees = list(
                User.objects
                .filter(profile__role="employee")
                .order_by("id")
            )

        results = []

        for employee in employees:
            employee_leads = Lead.objects.filter(
                assigned_to=employee
            )

            total_assigned = employee_leads.count()
            converted = employee_leads.filter(status="Converted").count()
            lost = employee_leads.filter(status="Lost").count()

            completed_followups = (
                FollowUp.objects
                .filter(
                    created_by=employee,
                    status="Completed"
                )
                .count()
            )

            if total_assigned:
                conversion_rate = round(
                    converted / total_assigned * 100,
                    2
                )
            else:
                conversion_rate = 0

            employee_data = {
                "employee": UserSimpleSerializer(employee).data,
                "total_assigned_leads": total_assigned,
                "new": employee_leads.filter(status="New").count(),
                "contacted": employee_leads.filter(status="Contacted").count(),
                "qualified": employee_leads.filter(status="Qualified").count(),
                "proposal_sent": employee_leads.filter(status="Proposal Sent").count(),
                "converted": converted,
                "lost": lost,
                "conversion_rate": conversion_rate,
                "completed_followups": completed_followups
            }

            results.append(employee_data)

        return Response({
            "count": len(results),
            "employees": results
        })