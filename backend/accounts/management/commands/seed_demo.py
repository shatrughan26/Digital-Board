from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta

from accounts.models import User
from departments.models import Department
from notices.models import Notice, NoticeCategory
from events.models import Event
from displays.models import DisplayScreen


class Command(BaseCommand):
    help = "Create demo accounts and sample Digital Board content."

    def handle(self, *args, **options):
        department, _ = Department.objects.get_or_create(
            name="Computer Science",
            defaults={"code": "CSE", "description": "Computer Science department"},
        )

        users = (
            ("superadmin", "Super Admin", "superadmin123"),
            ("admin", "Administrator", "admin123"),
            ("faculty", "Faculty", "faculty123"),
            ("student", "Student", "student123"),
        )
        for username, role, password in users:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    "role": role,
                    "department": department,
                    "email": f"{username}@digitalboard.local",
                    "is_staff": role in ("Super Admin", "Administrator"),
                    "is_superuser": role == "Super Admin",
                },
            )
            if created:
                user.set_password(password)
                user.save()

        category_names = (
            "Academic",
            "Examination",
            "Events",
            "Holidays",
            "Placement",
            "General",
            "Emergency",
        )
        categories = []
        for name in category_names:
            category, _ = NoticeCategory.objects.get_or_create(name=name)
            categories.append(category)

        faculty = User.objects.get(username="faculty")
        if not Notice.objects.exists():
            for title, description, category, priority in (
                (
                    "Semester Examination Schedule",
                    "The complete semester examination timetable is available for students and faculty.",
                    categories[1],
                    "High",
                ),
                (
                    "Annual Technical Symposium",
                    "Join students and faculty for projects, competitions, workshops, and technical talks.",
                    categories[2],
                    "Normal",
                ),
                (
                    "Academic Advising Week",
                    "Meet assigned academic advisors during the published advising sessions.",
                    categories[0],
                    "Normal",
                ),
            ):
                Notice.objects.create(
                    title=title,
                    description=description,
                    content=description,
                    category=category,
                    department=department,
                    author=faculty,
                    status=Notice.Status.PUBLISHED,
                    priority=priority,
                    publication_date=timezone.now(),
                    expiry_date=timezone.now() + timedelta(days=30),
                )

        if not Event.objects.exists():
            Event.objects.create(
                title="Innovation and Project Showcase",
                description="Student teams will demonstrate software, hardware, and research projects.",
                event_date=timezone.now() + timedelta(days=7),
                venue="Main Auditorium",
                department=department,
                status=Event.Status.PUBLISHED,
                organizer=faculty,
            )

        if not DisplayScreen.objects.exists():
            screen = DisplayScreen.objects.create(
                name="Main Reception Display",
                location="Main Building Reception",
                is_active=True,
                rotation_seconds=9,
                refresh_seconds=30,
            )
            screen.departments.add(department)

        self.stdout.write(self.style.SUCCESS("Digital Board demo data created."))
