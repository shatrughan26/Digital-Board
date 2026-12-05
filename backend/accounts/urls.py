from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import LoginView, ProfileView, RegisterView, SupabaseLoginView

urlpatterns = [
    path("login/", LoginView.as_view(), name="account-login"),
    path("supabase-login/", SupabaseLoginView.as_view(), name="supabase-account-login"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("register/", RegisterView.as_view(), name="account-register"),
    path("profile/", ProfileView.as_view(), name="account-profile"),
]
