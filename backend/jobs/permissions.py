from rest_framework import permissions


class IsEmployerOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.role == 'employer'


class IsJobOwner(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.employer == request.user


class IsApplicationParticipant(permissions.BasePermission):
    """Allow applicant or job employer to view/modify application."""
    def has_object_permission(self, request, view, obj):
        return obj.applicant == request.user or obj.job.employer == request.user
