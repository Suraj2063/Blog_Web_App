# users/urls.py

from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register),
    path('login/', views.login_user),
    path('logout/', views.logout_user),
    path('me/', views.get_current_user),
]