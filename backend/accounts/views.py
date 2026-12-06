import os

from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import AccountTokenSerializer, RegisterSerializer, UserSerializer
from .models import User
from config.supabase_client import supabase


class LoginView(TokenObtainPairView):
    serializer_class = AccountTokenSerializer


class SupabaseLoginView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        access_token = request.data.get("access_token")
        if not access_token:
            return Response(
                {"detail": "A Supabase access token is required."},
                status=400,
            )
        if supabase is None:
            return Response(
                {"detail": "Supabase authentication is not configured on the server."},
                status=503,
            )

        try:
            auth_user = supabase.auth.get_user(access_token).user
        except Exception:
            return Response(
                {"detail": "Invalid or expired Supabase session."},
                status=401,
            )

        if not auth_user or not auth_user.email:
            return Response(
                {"detail": "The Supabase account has no email address."},
                status=400,
            )

        email = auth_user.email.strip().lower()
        local_user = User.objects.filter(email__iexact=email).first()
        if local_user is None:
            local_user = User.objects.filter(username__iexact=email).first()

        metadata = getattr(auth_user, "user_metadata", {}) or {}
        faculty_emails = {
            configured_email.strip().lower()
            for configured_email in os.environ.get(
                "SUPABASE_FACULTY_EMAILS", ""
            ).split(",")
            if configured_email.strip()
        }

        if local_user is None:
            local_user = User(
                username=email,
                email=email,
                first_name=(metadata.get("first_name") or "").strip(),
                last_name=(metadata.get("last_name") or "").strip(),
                role=(
                    User.Role.FACULTY
                    if email in faculty_emails
                    else User.Role.STUDENT
                ),
            )
            local_user.set_unusable_password()
            local_user.save()
        elif email in faculty_emails and local_user.role != User.Role.FACULTY:
            local_user.role = User.Role.FACULTY
            local_user.save(update_fields=("role",))

        refresh = RefreshToken.for_user(local_user)
        refresh["role"] = local_user.role
        refresh["username"] = local_user.username

        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserSerializer(local_user).data,
            }
        )


class RegisterView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data, status=201)


class ProfileView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
