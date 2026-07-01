from rest_framework import serializers
from .models import Job, Application, SavedJob
from accounts.serializers import UserPublicSerializer


class JobListSerializer(serializers.ModelSerializer):
    employer_name = serializers.CharField(source='employer.company_name', read_only=True)
    employer_logo = serializers.ImageField(source='employer.company_logo', read_only=True)
    applications_count = serializers.IntegerField(read_only=True)
    salary_display = serializers.CharField(read_only=True)
    is_saved = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            'id', 'title', 'company_name', 'employer_name', 'employer_logo',
            'location', 'job_type', 'experience_level', 'salary_min', 'salary_max',
            'salary_currency', 'salary_display', 'skills_required', 'is_remote',
            'status', 'application_deadline', 'views_count', 'applications_count',
            'is_saved', 'created_at',
        ]

    def get_is_saved(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return SavedJob.objects.filter(user=request.user, job=obj).exists()
        return False


class JobDetailSerializer(serializers.ModelSerializer):
    employer = UserPublicSerializer(read_only=True)
    salary_display = serializers.CharField(read_only=True)
    applications_count = serializers.IntegerField(read_only=True)
    is_saved = serializers.SerializerMethodField()
    has_applied = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            'id', 'employer', 'title', 'company_name', 'description',
            'requirements', 'responsibilities', 'location', 'job_type',
            'experience_level', 'salary_min', 'salary_max', 'salary_currency',
            'salary_display', 'skills_required', 'is_remote', 'status',
            'application_deadline', 'views_count', 'applications_count',
            'is_saved', 'has_applied', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'employer', 'views_count', 'created_at', 'updated_at']

    def get_is_saved(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return SavedJob.objects.filter(user=request.user, job=obj).exists()
        return False

    def get_has_applied(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Application.objects.filter(job=obj, applicant=request.user).exists()
        return False


class JobWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Job
        fields = [
            'title', 'company_name', 'description', 'requirements',
            'responsibilities', 'location', 'job_type', 'experience_level',
            'salary_min', 'salary_max', 'salary_currency', 'skills_required',
            'is_remote', 'status', 'application_deadline',
        ]

    def validate(self, attrs):
        if attrs.get('salary_min') and attrs.get('salary_max'):
            if attrs['salary_min'] > attrs['salary_max']:
                raise serializers.ValidationError('Minimum salary cannot exceed maximum salary.')
        return attrs


class ApplicationSerializer(serializers.ModelSerializer):
    applicant = UserPublicSerializer(read_only=True)
    job_title = serializers.CharField(source='job.title', read_only=True)
    job_company = serializers.CharField(source='job.company_name', read_only=True)
    job_id = serializers.IntegerField(source='job.id', read_only=True)

    class Meta:
        model = Application
        fields = [
            'id', 'job', 'job_id', 'job_title', 'job_company', 'applicant',
            'cover_letter', 'resume', 'status', 'employer_notes',
            'applied_at', 'updated_at',
        ]
        read_only_fields = ['id', 'applicant', 'applied_at', 'updated_at', 'employer_notes']

    def validate(self, attrs):
        request = self.context.get('request')
        job = attrs.get('job')
        if job and job.status != 'open':
            raise serializers.ValidationError('This job is no longer accepting applications.')
        if job and Application.objects.filter(job=job, applicant=request.user).exists():
            raise serializers.ValidationError('You have already applied to this job.')
        return attrs


class SavedJobSerializer(serializers.ModelSerializer):
    job = JobListSerializer(read_only=True)

    class Meta:
        model = SavedJob
        fields = ['id', 'job', 'saved_at']
        read_only_fields = ['id', 'saved_at']
