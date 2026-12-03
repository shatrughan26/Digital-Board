from django.conf import settings
from django.db import models


class NoticeCategory(models.Model):
    name = models.CharField(max_length=80, unique=True)

    class Meta:
        ordering = ("name",)
        verbose_name_plural = "notice categories"

    def __str__(self):
        return self.name


class Notice(models.Model):
    class Status(models.TextChoices):
        DRAFT = "Draft", "Draft"
        PENDING = "Pending Approval", "Pending Approval"
        PUBLISHED = "Published", "Published"
        REJECTED = "Rejected", "Rejected"
        ARCHIVED = "Archived", "Archived"

    class Priority(models.TextChoices):
        NORMAL = "Normal", "Normal"
        HIGH = "High", "High"
        URGENT = "Urgent", "Urgent"

    title = models.CharField(max_length=240)
    description = models.TextField(blank=True)
    content = models.TextField(blank=True)
    category = models.ForeignKey(
        NoticeCategory,
        on_delete=models.PROTECT,
        related_name="notices",
        null=True,
        blank=True,
    )
    department = models.ForeignKey(
        "departments.Department",
        on_delete=models.PROTECT,
        related_name="notices",
        null=True,
        blank=True,
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="authored_notices",
    )
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    priority = models.CharField(max_length=10, choices=Priority.choices, default=Priority.NORMAL)
    publication_date = models.DateTimeField(null=True, blank=True)
    expiry_date = models.DateTimeField(null=True, blank=True)
    image = models.ImageField(upload_to="notices/images/", null=True, blank=True)
    thumbnail = models.ImageField(upload_to="notices/thumbnails/", null=True, blank=True)
    attachment = models.FileField(upload_to="notices/attachments/", null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-publication_date", "-created_at")
        indexes = [
            models.Index(fields=("status", "publication_date")),
            models.Index(fields=("category", "department")),
        ]

    def __str__(self):
        return self.title
