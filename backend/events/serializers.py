from rest_framework import serializers

from .models import Event


class EventSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source="department.name", read_only=True)

    class Meta:
        model = Event
        fields = (
            "id", "title", "description", "event_date", "venue", "department",
            "department_name", "poster", "registration_link", "status",
            "organizer", "created_at", "updated_at",
        )
        read_only_fields = ("id", "organizer", "created_at", "updated_at")

    def validate_poster(self, value):
        if value:
            if getattr(value, "content_type", None) not in ("image/jpeg", "image/png"):
                raise serializers.ValidationError("Only JPG and PNG posters are allowed.")
            if value.size > 5 * 1024 * 1024:
                raise serializers.ValidationError("Posters must be 5 MB or smaller.")
        return value

    def create(self, validated_data):
        validated_data["organizer"] = self.context["request"].user
        return super().create(validated_data)
