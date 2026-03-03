from rest_framework.permissions import BasePermission


class IsStudent(BasePermission):
    """Allows access only to students."""

    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'student'


class IsFaculty(BasePermission):
    """Allows access only to faculty."""

    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'faculty'


class IsAdmin(BasePermission):
    """Allows access only to admins."""

    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'admin'


class IsFacultyOrAdmin(BasePermission):
    """Allows access to faculty or admins."""

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role in ['faculty', 'admin']
        )
