from django.db.models import Q
from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import Job, Application, SavedJob
from .serializers import (
    JobListSerializer, JobDetailSerializer, JobWriteSerializer,
    ApplicationSerializer, SavedJobSerializer
)
from .permissions import IsEmployerOrReadOnly, IsJobOwner, IsApplicationParticipant


class JobViewSet(viewsets.ModelViewSet):
    """
    list:    GET  /api/jobs/
    create:  POST /api/jobs/         (employer only)
    retrieve:GET  /api/jobs/{id}/
    update:  PUT  /api/jobs/{id}/    (owner only)
    destroy: DEL  /api/jobs/{id}/    (owner only)
    """
    queryset = Job.objects.select_related('employer').all()
    permission_classes = [IsEmployerOrReadOnly, IsJobOwner]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'company_name', 'location', 'skills_required', 'description']
    ordering_fields = ['created_at', 'salary_min', 'salary_max', 'views_count']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return JobWriteSerializer
        if self.action == 'retrieve':
            return JobDetailSerializer
        return JobListSerializer

    def get_queryset(self):
        qs = super().get_queryset()

        # Only show open jobs publicly; employers see own jobs
        user = self.request.user
        if not user.is_authenticated:
            qs = qs.filter(status='open')
        elif user.role == 'seeker':
            qs = qs.filter(status='open')
        elif user.role == 'employer' and self.action == 'list':
            # Default list shows open jobs; employer_jobs action shows their own
            qs = qs.filter(status='open')

        # Filters
        params = self.request.query_params
        if job_type := params.get('job_type'):
            qs = qs.filter(job_type=job_type)
        if location := params.get('location'):
            qs = qs.filter(location__icontains=location)
        if experience := params.get('experience_level'):
            qs = qs.filter(experience_level=experience)
        if is_remote := params.get('is_remote'):
            qs = qs.filter(is_remote=is_remote.lower() == 'true')
        if salary_min := params.get('salary_min'):
            qs = qs.filter(salary_min__gte=salary_min)

        return qs

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.views_count += 1
        instance.save(update_fields=['views_count'])
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    def perform_create(self, serializer):
        serializer.save(
            employer=self.request.user,
            company_name=self.request.user.company_name or serializer.validated_data.get('company_name', '')
        )

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def my_jobs(self, request):
        """Employer: list all their posted jobs."""
        if not request.user.is_employer:
            return Response({'error': 'Only employers can access this.'}, status=403)
        qs = Job.objects.filter(employer=request.user)
        serializer = JobListSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=True, methods=['post', 'delete'], permission_classes=[permissions.IsAuthenticated])
    def save_job(self, request, pk=None):
        """Toggle save/unsave a job."""
        job = self.get_object()
        saved, created = SavedJob.objects.get_or_create(user=request.user, job=job)
        if not created:
            saved.delete()
            return Response({'saved': False, 'message': 'Job removed from saved.'})
        return Response({'saved': True, 'message': 'Job saved.'}, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def saved(self, request):
        """List all saved jobs for current user."""
        saved = SavedJob.objects.filter(user=request.user).select_related('job', 'job__employer')
        serializer = SavedJobSerializer(saved, many=True, context={'request': request})
        return Response(serializer.data)


class ApplicationViewSet(viewsets.ModelViewSet):
    """
    list:    GET  /api/applications/          (own applications)
    create:  POST /api/applications/          (seeker applies)
    retrieve:GET  /api/applications/{id}/
    update:  PUT  /api/applications/{id}/     (employer updates status)
    destroy: DEL  /api/applications/{id}/     (applicant withdraws)
    """
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated, IsApplicationParticipant]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'employer':
            return Application.objects.filter(
                job__employer=user
            ).select_related('applicant', 'job')
        return Application.objects.filter(
            applicant=user
        ).select_related('job', 'job__employer')

    def perform_create(self, serializer):
        if self.request.user.role != 'seeker':
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Only job seekers can apply.')
        serializer.save(applicant=self.request.user)

    def partial_update(self, request, *args, **kwargs):
        """Employer can update status/notes; applicant can withdraw."""
        application = self.get_object()
        user = request.user

        if user.role == 'employer' and application.job.employer == user:
            allowed = {'status', 'employer_notes'}
            data = {k: v for k, v in request.data.items() if k in allowed}
        elif application.applicant == user:
            data = {}
            if 'status' in request.data and request.data['status'] == 'withdrawn':
                data['status'] = 'withdrawn'
        else:
            return Response({'error': 'Forbidden.'}, status=403)

        serializer = self.get_serializer(application, data=data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def for_job(self, request):
        """Employer: get all applications for a specific job."""
        job_id = request.query_params.get('job_id')
        if not job_id:
            return Response({'error': 'job_id is required.'}, status=400)
        if request.user.role != 'employer':
            return Response({'error': 'Employers only.'}, status=403)
        apps = Application.objects.filter(
            job_id=job_id, job__employer=request.user
        ).select_related('applicant', 'job')
        serializer = ApplicationSerializer(apps, many=True, context={'request': request})
        return Response(serializer.data)
