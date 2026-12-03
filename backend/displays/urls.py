from rest_framework.routers import DefaultRouter

from .views import DisplayScreenViewSet

router = DefaultRouter()
router.register("", DisplayScreenViewSet, basename="display")
urlpatterns = router.urls
