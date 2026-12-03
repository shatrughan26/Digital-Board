from django.utils import timezone
from rest_framework import filters, viewsets
from rest_framework.permissions import SAFE_METHODS, BasePermission

from .models import Event
from .serializers import EventSerializer


class EventPermission(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        if not request.user.is_authenticated:
            return False
        return request.user.is_superuser or getattr(request.user, "is_management_role", False)


class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer
    permission_classes = (EventPermission,)
    filter_backends = (filters.SearchFilter, filters.OrderingFilter)
    search_fields = ("title", "description", "venue")
    ordering_fields = ("event_date", "created_at")

    def get_queryset(self):
        queryset = Event.objects.select_related("department", "organizer")
        upcoming = self.request.query_params.get("upcoming")
        if upcoming == "true":
            queryset = queryset.filter(status=Event.Status.PUBLISHED, event_date__gte=timezone.now())
        elif not (self.request.user.is_authenticated and getattr(self.request.user, "is_management_role", False)):
            queryset = queryset.filter(status=Event.Status.PUBLISHED, event_date__gte=timezone.now())
        return queryset
