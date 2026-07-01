from django.contrib import admin
from .models import Job, Application, SavedJob


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ['title', 'company_name', 'job_type', 'status', 'applications_count', 'created_at']
    list_filter = ['status', 'job_type', 'experience_level', 'is_remote']
    search_fields = ['title', 'company_name', 'location']
    readonly_fields = ['views_count', 'created_at', 'updated_at']

    def applications_count(self, obj):
        return obj.applications.count()
    applications_count.short_description = 'Applications'


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ['applicant', 'job', 'status', 'applied_at']
    list_filter = ['status', 'applied_at']
    search_fields = ['applicant__email', 'job__title']
    readonly_fields = ['applied_at', 'updated_at']


@admin.register(SavedJob)
class SavedJobAdmin(admin.ModelAdmin):
    list_display = ['user', 'job', 'saved_at']
    readonly_fields = ['saved_at']
