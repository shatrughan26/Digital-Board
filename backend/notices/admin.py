from django.contrib import admin

from .models import Notice, NoticeCategory


@admin.register(NoticeCategory)
class NoticeCategoryAdmin(admin.ModelAdmin):
    search_fields = ("name",)


@admin.register(Notice)
class NoticeAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "department", "status", "priority", "publication_date")
    list_filter = ("status", "priority", "category", "department")
    search_fields = ("title", "description", "content")
