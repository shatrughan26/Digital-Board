from django.contrib import admin

from .models import DisplayScreen


@admin.register(DisplayScreen)
class DisplayScreenAdmin(admin.ModelAdmin):
    list_display = ("name", "location", "is_active", "rotation_seconds", "refresh_seconds")
    filter_horizontal = ("departments",)
