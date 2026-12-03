from django.conf import settings
from django.db import models


class Event(models.Model):
    class Status(models.TextChoices):
        DRAFT = "Draft", "Draft"
        PUBLISHED = "Published", "Published"
        CANCELLED = "Cancelled", "Cancelled"
        COMPLETED = "Completed", "Completed"

    title = models.CharField(max_length=240)
    description = models.TextField(blank=True)
    event_date = models.DateTimeField()
    venue = models.CharField(max_length=240, blank=True)
    department = models.ForeignKey(
        "departments.Department",
        on_delete=models.PROTECT,
        related_name="events",
        null=True,
        blank=True,
    )
    poster = models.ImageField(upload_to="events/posters/", null=True, blank=True)
    registration_link = models.URLField(blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PUBLISHED)
    organizer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="organized_events",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("event_date",)
        indexes = [models.Index(fields=("status", "event_date"))]

    def __str__(self):
        return self.title
