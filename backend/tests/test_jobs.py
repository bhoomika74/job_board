import pytest
from django.urls import reverse
from rest_framework.test import APIClient
from accounts.models import User
from jobs.models import Job, Application


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def employer(db):
    return User.objects.create_user(
        username='employer1', email='emp@test.com',
        password='Pass123!', role='employer', company_name='TechCorp'
    )


@pytest.fixture
def seeker(db):
    return User.objects.create_user(
        username='seeker1', email='seeker@test.com',
        password='Pass123!', role='seeker'
    )


@pytest.fixture
def job(db, employer):
    return Job.objects.create(
        employer=employer,
        title='Senior Django Developer',
        company_name='TechCorp',
        description='Build great software.',
        location='San Francisco, CA',
        job_type='full_time',
        experience_level='senior',
        salary_min=120000,
        salary_max=160000,
        status='open',
    )


@pytest.mark.django_db
class TestJobCRUD:
    def test_list_jobs_public(self, api_client, job):
        url = reverse('job-list')
        response = api_client.get(url)
        assert response.status_code == 200
        assert response.data['count'] >= 1

    def test_create_job_employer(self, api_client, employer):
        api_client.force_authenticate(user=employer)
        url = reverse('job-list')
        data = {
            'title': 'React Developer',
            'company_name': 'TechCorp',
            'description': 'Build React apps.',
            'location': 'Remote',
            'job_type': 'remote',
            'experience_level': 'mid',
            'status': 'open',
        }
        response = api_client.post(url, data)
        assert response.status_code == 201

    def test_create_job_seeker_forbidden(self, api_client, seeker):
        api_client.force_authenticate(user=seeker)
        url = reverse('job-list')
        data = {
            'title': 'React Developer',
            'company_name': 'TechCorp',
            'description': 'Build React apps.',
            'location': 'Remote',
            'job_type': 'remote',
            'experience_level': 'mid',
        }
        response = api_client.post(url, data)
        assert response.status_code == 403

    def test_update_job_owner_only(self, api_client, employer, seeker, job):
        api_client.force_authenticate(user=seeker)
        url = reverse('job-detail', args=[job.id])
        response = api_client.patch(url, {'title': 'Hacked Title'})
        assert response.status_code == 403

        api_client.force_authenticate(user=employer)
        response = api_client.patch(url, {'title': 'Updated Title'})
        assert response.status_code == 200
        job.refresh_from_db()
        assert job.title == 'Updated Title'

    def test_delete_job(self, api_client, employer, job):
        api_client.force_authenticate(user=employer)
        url = reverse('job-detail', args=[job.id])
        response = api_client.delete(url)
        assert response.status_code == 204
        assert not Job.objects.filter(id=job.id).exists()

    def test_filter_by_job_type(self, api_client, job):
        url = reverse('job-list')
        response = api_client.get(url, {'job_type': 'full_time'})
        assert response.status_code == 200
        for result in response.data['results']:
            assert result['job_type'] == 'full_time'

    def test_search_jobs(self, api_client, job):
        url = reverse('job-list')
        response = api_client.get(url, {'search': 'Django'})
        assert response.status_code == 200
        assert response.data['count'] >= 1


@pytest.mark.django_db
class TestApplications:
    def test_seeker_can_apply(self, api_client, seeker, job):
        api_client.force_authenticate(user=seeker)
        url = reverse('application-list')
        data = {'job': job.id, 'cover_letter': 'I am a great fit!'}
        response = api_client.post(url, data)
        assert response.status_code == 201
        assert Application.objects.filter(job=job, applicant=seeker).exists()

    def test_cannot_apply_twice(self, api_client, seeker, job):
        Application.objects.create(job=job, applicant=seeker)
        api_client.force_authenticate(user=seeker)
        url = reverse('application-list')
        response = api_client.post(url, {'job': job.id})
        assert response.status_code == 400

    def test_employer_updates_status(self, api_client, employer, seeker, job):
        app = Application.objects.create(job=job, applicant=seeker)
        api_client.force_authenticate(user=employer)
        url = reverse('application-detail', args=[app.id])
        response = api_client.patch(url, {'status': 'shortlisted'})
        assert response.status_code == 200
        app.refresh_from_db()
        assert app.status == 'shortlisted'

    def test_save_and_unsave_job(self, api_client, seeker, job):
        api_client.force_authenticate(user=seeker)
        url = reverse('job-save-job', args=[job.id])
        # Save
        response = api_client.post(url)
        assert response.status_code == 201
        assert response.data['saved'] is True
        # Unsave (toggle)
        response = api_client.post(url)
        assert response.status_code == 200
        assert response.data['saved'] is False
