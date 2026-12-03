from rest_framework.routers import DefaultRouter

from .views import NoticeCategoryViewSet, NoticeViewSet

router = DefaultRouter()
router.register("categories", NoticeCategoryViewSet, basename="notice-category")
router.register("", NoticeViewSet, basename="notice")
urlpatterns = router.urls
