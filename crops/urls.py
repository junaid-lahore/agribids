from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    CropListView, CropDetailView,
    DashboardView, CropCreateView, CropUpdateView, CropDeleteView
)

app_name = 'crops'

urlpatterns = [
    path('', views.crops_list, name='crops_list'),             # Default list page
    path('crops/upload/', views.upload_crop, name='upload_crop'),        # Form se crop add
    path('crops/', views.crops_list, name='crops'),   # Optional: same list
    path('add-crop/', views.add_crop, name='add_crop'), # Manual crop add
    path('add-to-cart/<int:crop_id>/', views.add_to_cart, name='add_to_cart'),
    path("remove-from-cart/<int:crop_id>/", views.remove_from_cart, name="remove_from_cart"),
    path('cart/', views.cart_view, name='cart_view'),
    path('register/', views.RegisterView.as_view(), name='auth_register'),
    path('token/', views.MyTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('chatbot/', views.chatbot, name='chatbot'),
    path('my-orders/', views.my_orders, name='my_orders'),
    path('confirm-order/', views.confirm_order, name='confirm_order'),
    path("upload/", views.upload_crop, name="upload_crop"),
    path("",         CropListView.as_view(),    name="list"),
    path("<int:pk>/",CropDetailView.as_view(),  name="detail"),
    # User dashboard
    path("dashboard/",          DashboardView.as_view(),   name="dashboard"),
    path("dashboard/add/",      CropCreateView.as_view(),  name="add"),
    path("dashboard/<int:pk>/edit/",   CropUpdateView.as_view(),  name="edit"),
    path("dashboard/<int:pk>/delete/", CropDeleteView.as_view(),  name="delete"),
]
