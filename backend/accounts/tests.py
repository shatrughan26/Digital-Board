from rest_framework.test import APITestCase

from .models import User


class AccountApiTests(APITestCase):
    def test_health_check(self):
        response = self.client.get("/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "success")

    def test_profile_requires_authentication(self):
        response = self.client.get("/api/accounts/profile/")

        self.assertEqual(response.status_code, 401)

    def test_register_and_profile_flow(self):
        response = self.client.post(
            "/api/accounts/register/",
            {
                "username": "student-test",
                "email": "student-test@example.com",
                "password": "Strong-Test-Password-123!",
                "first_name": "Test",
                "last_name": "Student",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        user = User.objects.get(username="student-test")
        self.client.force_authenticate(user)
        profile = self.client.get("/api/accounts/profile/")
        self.assertEqual(profile.status_code, 200)
        self.assertEqual(profile.json()["role"], "Student")
