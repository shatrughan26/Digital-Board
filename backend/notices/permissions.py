from rest_framework.permissions import SAFE_METHODS, BasePermission


class NoticePermission(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        if not request.user.is_authenticated:
            return False
        return request.user.is_superuser or getattr(request.user, "is_management_role", False)

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        if request.user.is_superuser or getattr(request.user, "is_management_role", False):
            return True
        return obj.author == request.user
