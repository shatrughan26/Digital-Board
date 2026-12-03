from django.contrib import admin

from .models import Event


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("title", "event_date", "venue", "department", "status")
    list_filter = ("status", "department")
    search_fields = ("title", "description", "venue")
