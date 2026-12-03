from django.db.models import Q
from django.utils import timezone
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from events.models import Event
from notices.models import Notice
from notices.serializers import NoticeSerializer
from .models import DisplayScreen
from .serializers import DisplayScreenSerializer
from events.serializers import EventSerializer


class DisplayScreenViewSet(ModelViewSet):
    queryset = DisplayScreen.objects.filter(is_active=True)
    serializer_class = DisplayScreenSerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve", "notices"):
            return (AllowAny(),)
        return (IsAuthenticated(),)

    @action(detail=True, methods=("get",), url_path="notices")
    def notices(self, request, pk=None):
        screen = self.get_object()
        now = timezone.now()
        notices = Notice.objects.filter(status=Notice.Status.PUBLISHED).filter(
            Q(publication_date__isnull=True) | Q(publication_date__lte=now)
        ).filter(
            Q(expiry_date__isnull=True) | Q(expiry_date__gte=now)
        )
        department_ids = screen.departments.values_list("id", flat=True)
        if department_ids:
            notices = notices.filter(Q(department_id__in=department_ids) | Q(department__isnull=True))
        events = Event.objects.filter(
            status=Event.Status.PUBLISHED,
            event_date__gte=now,
        ).order_by("event_date")[:10]
        return Response({
            "screen": DisplayScreenSerializer(screen).data,
            "notices": NoticeSerializer(
                notices.select_related("category", "department", "author"),
                many=True,
                context={"request": request},
            ).data,
            "events": EventSerializer(
                events,
                many=True,
                context={"request": request},
            ).data,
        })
