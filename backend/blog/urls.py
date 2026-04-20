# blog/urls.py

from django.urls import path
from . import views

urlpatterns = [
    path('posts/', views.get_all_posts),
    path('posts/create/', views.create_post),
    path('posts/<int:pk>/', views.get_single_post),
    path('posts/<int:pk>/update/', views.update_post),
    path('posts/<int:pk>/delete/', views.delete_post),
    path('posts/<int:pk>/comment/', views.add_comment),
    path('comments/<int:pk>/delete/', views.delete_comment),
]