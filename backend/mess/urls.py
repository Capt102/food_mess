from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import AbsenceViewSet, ExpenseViewSet, MemberListView, MeView, ReviewViewSet

router = DefaultRouter()
router.register("expenses", ExpenseViewSet, basename="expense")
router.register("absences", AbsenceViewSet, basename="absence")
router.register("reviews", ReviewViewSet, basename="review")
urlpatterns = [path("me/", MeView.as_view()), path("members/", MemberListView.as_view()), path("", include(router.urls))]
