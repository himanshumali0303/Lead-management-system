from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework.authtoken.models import Token
from rest_framework import status

from account.models import UserProfile
from .models import Lead


class LeadAPITestCase(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            username='testadmin', email='admin@test.com', password='Admin@123'
        )
        self.manager = User.objects.create_user(
            username='testmanager', email='manager@test.com', password='Manager@123'
        )
        self.employee1 = User.objects.create_user(
            username='testemployee1', email='e1@test.com', password='Employee@123'
        )
        self.employee2 = User.objects.create_user(
            username='testemployee2', email='e2@test.com', password='Employee@123'
        )
        UserProfile.objects.filter(user=self.manager).update(role='manager')

        self.lead = Lead.objects.create(
            name='Rahul Sharma', company_name='Tech Solutions',
            email='rahul@test.com', phone='+919876540001',
            country='India', service_required='Web Development',
            budget=50000, status='New', source='Website'
        )
        self.client.credentials(
            HTTP_AUTHORIZATION='Token ' + Token.objects.create(user=self.admin).key
        )

    def test_create_and_source(self):
        response = self.client.post('/api/leads/', {
            'name': 'Amit Kumar', 'email': 'amit@test.com',
            'service_required': 'Django', 'source': 'Referral'
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['source'], 'Referral')

    def test_duplicate_email(self):
        response = self.client.post('/api/leads/', {
            'name': 'Duplicate', 'email': 'RAHUL@test.com',
            'service_required': 'Django'
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)

    def test_list_view_update(self):
        self.assertEqual(self.client.get('/api/leads/').status_code, 200)
        self.assertEqual(self.client.get(f'/api/leads/{self.lead.id}/').status_code, 200)
        response = self.client.patch(f'/api/leads/{self.lead.id}/', {'name': 'Rahul Updated'}, format='json')
        self.assertEqual(response.status_code, 200)

    def test_employee_cannot_delete(self):
        token = Token.objects.create(user=self.employee1)
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + token.key)
        response = self.client.delete(f'/api/leads/{self.lead.id}/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_only_manager_can_assign(self):
        token = Token.objects.create(user=self.employee1)
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + token.key)
        response = self.client.patch(
            f'/api/leads/{self.lead.id}/assign/',
            {'assigned_to_id': self.employee2.id}, format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

        token = Token.objects.create(user=self.manager)
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + token.key)
        response = self.client.patch(
            f'/api/leads/{self.lead.id}/assign/',
            {'assigned_to_id': self.employee1.id}, format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['assigned_to']['username'], 'testemployee1')

    def test_unassigned_endpoint(self):
        token = Token.objects.create(user=self.manager)
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + token.key)
        response = self.client.get('/api/leads/unassigned/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['count'], 1)

    def test_bulk_assignment_preserves_existing_assignments(self):
        self.lead.assigned_to = self.employee2
        self.lead.save()
        Lead.objects.bulk_create([
            Lead(name=f'Lead {i}', email=f'bulk{i}@test.com', service_required='Django')
            for i in range(2, 12)
        ])
        token = Token.objects.create(user=self.manager)
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + token.key)
        response = self.client.post('/api/leads/auto-assign/', {
            'employee_ids': [self.employee1.id, self.employee2.id],
            'batch_size': 5
        }, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(Lead.objects.get(id=self.lead.id).assigned_to, self.employee2)
        self.assertEqual(Lead.objects.filter(assigned_to=self.employee1).count(), 5)

    def test_performance(self):
        self.lead.assigned_to = self.employee1
        self.lead.status = 'Converted'
        self.lead.save()
        response = self.client.get('/api/performance/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['employees'][0]['total_assigned_leads'], 1)

    def test_duplicate_list(self):
        response = self.client.get('/api/leads/duplicates/')
        self.assertEqual(response.status_code, 200)

    def test_auth_required(self):
        self.client.credentials()
        response = self.client.get('/api/leads/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
