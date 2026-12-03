from django.db import models


class DisplayScreen(models.Model):
    name = models.CharField(max_length=120)
    location = models.CharField(max_length=240, blank=True)
    is_active = models.BooleanField(default=True)
    rotation_seconds = models.PositiveIntegerField(default=9)
    refresh_seconds = models.PositiveIntegerField(default=30)
    departments = models.ManyToManyField(
        "departments.Department",
        blank=True,
        related_name="display_screens",
    )

    def __str__(self):
        return self.name
