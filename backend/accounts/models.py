from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        SUPER_ADMIN = "Super Admin", "Super Admin"
        ADMINISTRATOR = "Administrator", "Administrator"
        FACULTY = "Faculty", "Faculty"
        STUDENT = "Student", "Student"

    role = models.CharField(max_length=20, choices=Role.choices, default=Role.STUDENT)
    department = models.ForeignKey(
        "departments.Department",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="users",
    )
    phone = models.CharField(max_length=20, blank=True)

    @property
    def is_management_role(self):
        return self.role in {
            self.Role.SUPER_ADMIN,
            self.Role.ADMINISTRATOR,
            self.Role.FACULTY,
        }
