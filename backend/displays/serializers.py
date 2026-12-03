from rest_framework import serializers

from .models import DisplayScreen


class DisplayScreenSerializer(serializers.ModelSerializer):
    class Meta:
        model = DisplayScreen
        fields = (
            "id", "name", "location", "is_active", "rotation_seconds",
            "refresh_seconds", "departments",
        )
