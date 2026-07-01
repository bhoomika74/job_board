from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = [
        ('employer', 'Employer'),
        ('seeker', 'Job Seeker'),
    ]
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='seeker')
    email = models.EmailField(unique=True)
    bio = models.TextField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    location = models.CharField(max_length=100, blank=True)
    website = models.URLField(blank=True)
    # Employer-specific
    company_name = models.CharField(max_length=200, blank=True)
    company_logo = models.ImageField(upload_to='logos/', blank=True, null=True)
    company_description = models.TextField(blank=True)
    # Seeker-specific
    resume = models.FileField(upload_to='resumes/', blank=True, null=True)
    skills = models.CharField(max_length=500, blank=True, help_text='Comma-separated skills')
    experience_years = models.PositiveIntegerField(default=0)
    linkedin = models.URLField(blank=True)
    github = models.URLField(blank=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'role']

    class Meta:
        db_table = 'accounts_user'

    @property
    def is_employer(self):
        return self.role == 'employer'

    @property
    def is_seeker(self):
        return self.role == 'seeker'

    def __str__(self):
        return f"{self.email} ({self.role})"
