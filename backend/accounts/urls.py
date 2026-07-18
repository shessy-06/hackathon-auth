from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    RegisterView, DashboardView, UserViewSet, ProjectViewSet, BugViewSet,
    RequirementDocumentViewSet, FeatureViewSet
)

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'projects', ProjectViewSet, basename='project')
router.register(r'bugs', BugViewSet, basename='bug')
router.register(r'requirements', RequirementDocumentViewSet, basename='requirement')
router.register(r'features', FeatureViewSet, basename='feature')

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='api-register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='api-login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='api-refresh'),
    path('dashboard/', DashboardView.as_view(), name='api-dashboard'),
    path('', include(router.urls)),
]
