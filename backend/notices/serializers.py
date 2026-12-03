from django.utils import timezone
from rest_framework import serializers

from .models import Notice, NoticeCategory


class NoticeCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = NoticeCategory
        fields = ("id", "name")


class NoticeSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(required=False, write_only=True)
    department_name = serializers.CharField(source="department.name", read_only=True)
    author_name = serializers.CharField(source="author.get_full_name", read_only=True)

    class Meta:
        model = Notice
        fields = (
            "id", "title", "description", "content", "category", "category_name",
            "department", "department_name", "author", "author_name", "status",
            "priority", "publication_date", "expiry_date", "image", "thumbnail",
            "attachment", "created_at", "updated_at",
        )
        read_only_fields = ("id", "author", "publication_date", "created_at", "updated_at")

    def validate_attachment(self, value):
        if value and not value.name.lower().endswith(".pdf"):
            raise serializers.ValidationError("Only PDF attachments are allowed.")
        if value and value.size > 10 * 1024 * 1024:
            raise serializers.ValidationError("Attachments must be 10 MB or smaller.")
        return value

    def validate_image(self, value):
        if value:
            allowed = {"image/jpeg", "image/png"}
            if getattr(value, "content_type", None) not in allowed:
                raise serializers.ValidationError("Only JPG and PNG images are allowed.")
            if value.size > 5 * 1024 * 1024:
                raise serializers.ValidationError("Images must be 5 MB or smaller.")
        return value

    def create(self, validated_data):
        validated_data["author"] = self.context["request"].user
        category_name = validated_data.pop("category_name", None)
        if category_name and not validated_data.get("category"):
            category, _ = NoticeCategory.objects.get_or_create(name=category_name)
            validated_data["category"] = category
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if instance.author != self.context["request"].user and not self.context["request"].user.is_management_role:
            raise serializers.ValidationError("You cannot edit this notice.")
        return super().update(instance, validated_data)
