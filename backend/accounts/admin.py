from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['email', 'username', 'role', 'company_name', 'date_joined', 'is_active']
    list_filter = ['role', 'is_active', 'is_staff']
    search_fields = ['email', 'username', 'company_name']
    ordering = ['-date_joined']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Role & Profile', {'fields': ('role', 'bio', 'phone', 'location', 'website')}),
        ('Employer', {'fields': ('company_name', 'company_logo', 'company_description')}),
        ('Job Seeker', {'fields': ('resume', 'skills', 'experience_years', 'linkedin', 'github')}),
    )
