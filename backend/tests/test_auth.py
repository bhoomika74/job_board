import pytest
from django.urls import reverse
from rest_framework.test import APIClient
from accounts.models import User


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def employer_user(db):
    return User.objects.create_user(
        username='employer1',
        email='employer@test.com',
        password='SecurePass123!',
        role='employer',
        company_name='TechCorp'
    )


@pytest.fixture
def seeker_user(db):
    return User.objects.create_user(
        username='seeker1',
        email='seeker@test.com',
        password='SecurePass123!',
        role='seeker'
    )


@pytest.mark.django_db
class TestRegistration:
    def test_register_seeker_success(self, api_client):
        url = reverse('register')
        data = {
            'username': 'newseeker',
            'email': 'newseeker@test.com',
            'password': 'SecurePass123!',
            'password2': 'SecurePass123!',
            'role': 'seeker',
        }
        response = api_client.post(url, data)
        assert response.status_code == 201
        assert response.data['user']['role'] == 'seeker'
        assert User.objects.filter(email='newseeker@test.com').exists()

    def test_register_employer_requires_company(self, api_client):
        url = reverse('register')
        data = {
            'username': 'newemployer',
            'email': 'emp@test.com',
            'password': 'SecurePass123!',
            'password2': 'SecurePass123!',
            'role': 'employer',
            # Missing company_name
        }
        response = api_client.post(url, data)
        assert response.status_code == 400
        assert 'company_name' in response.data

    def test_register_password_mismatch(self, api_client):
        url = reverse('register')
        data = {
            'username': 'user1',
            'email': 'user1@test.com',
            'password': 'SecurePass123!',
            'password2': 'WrongPass!',
            'role': 'seeker',
        }
        response = api_client.post(url, data)
        assert response.status_code == 400

    def test_register_duplicate_email(self, api_client, seeker_user):
        url = reverse('register')
        data = {
            'username': 'seeker2',
            'email': 'seeker@test.com',  # already exists
            'password': 'SecurePass123!',
            'password2': 'SecurePass123!',
            'role': 'seeker',
        }
        response = api_client.post(url, data)
        assert response.status_code == 400


@pytest.mark.django_db
class TestLogin:
    def test_login_success(self, api_client, seeker_user):
        url = reverse('login')
        response = api_client.post(url, {
            'email': 'seeker@test.com',
            'password': 'SecurePass123!',
        })
        assert response.status_code == 200
        assert 'access' in response.data
        assert 'refresh' in response.data
        assert response.data['user']['role'] == 'seeker'

    def test_login_wrong_password(self, api_client, seeker_user):
        url = reverse('login')
        response = api_client.post(url, {
            'email': 'seeker@test.com',
            'password': 'wrongpassword',
        })
        assert response.status_code == 401

    def test_profile_requires_auth(self, api_client):
        url = reverse('profile')
        response = api_client.get(url)
        assert response.status_code == 401

    def test_profile_returns_own_data(self, api_client, seeker_user):
        api_client.force_authenticate(user=seeker_user)
        url = reverse('profile')
        response = api_client.get(url)
        assert response.status_code == 200
        assert response.data['email'] == seeker_user.email
