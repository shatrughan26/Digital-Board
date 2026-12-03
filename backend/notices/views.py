from django.db import models
from django.utils import timezone
from rest_framework import filters, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Notice, NoticeCategory
from .permissions import NoticePermission
from .serializers import NoticeCategorySerializer, NoticeSerializer


class NoticeCategoryViewSet(viewsets.ModelViewSet):
    queryset = NoticeCategory.objects.all()
    serializer_class = NoticeCategorySerializer
    search_fields = ("name",)


class NoticeViewSet(viewsets.ModelViewSet):
    serializer_class = NoticeSerializer
    permission_classes = (NoticePermission,)
    filter_backends = (filters.SearchFilter, filters.OrderingFilter)
    search_fields = ("title", "description", "content")
    ordering_fields = ("created_at", "publication_date", "expiry_date", "priority")

    def get_queryset(self):
        queryset = Notice.objects.select_related("category", "department", "author")
        user = self.request.user
        status_filter = self.request.query_params.get("status")
        if status_filter:
            queryset = queryset.filter(status=status_filter)

        if self.request.method in ("GET", "HEAD", "OPTIONS") and (
            not user.is_authenticated or not getattr(user, "is_management_role", False)
        ):
            now = timezone.now()
            queryset = queryset.filter(status=Notice.Status.PUBLISHED).filter(
                models.Q(publication_date__isnull=True) | models.Q(publication_date__lte=now)
            ).filter(
                models.Q(expiry_date__isnull=True) | models.Q(expiry_date__gte=now)
            )
        return queryset

    @action(detail=True, methods=("post",))
    def publish(self, request, pk=None):
        notice = self.get_object()
        if not getattr(request.user, "is_management_role", False):
            return Response({"detail": "Only administrators or faculty can publish."}, status=403)
        notice.status = Notice.Status.PUBLISHED
        notice.publication_date = timezone.now()
        notice.save(update_fields=("status", "publication_date", "updated_at"))
        return Response(NoticeSerializer(notice, context={"request": request}).data)

    @action(detail=True, methods=("post",))
    def archive(self, request, pk=None):
        notice = self.get_object()
        if not getattr(request.user, "is_management_role", False):
            return Response({"detail": "Only administrators or faculty can archive."}, status=403)
        notice.status = Notice.Status.ARCHIVED
        notice.save(update_fields=("status", "updated_at"))
        return Response(NoticeSerializer(notice, context={"request": request}).data)
