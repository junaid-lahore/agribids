from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    CropListView, CropDetailView,
    DashboardView, CropCreateView, CropUpdateView, CropDeleteView
)

app_name = 'crops'

urlpatterns = [
    path('', views.crops_list, name='crops_list'),             # Default list page        # Form se crop add
    path('add-crop/', views.add_crop, name='add_crop'), # Manual crop add
    path("remove-from-cart/<int:crop_id>/", views.remove_from_cart, name="remove_from_cart"),
    path('cart/', views.cart_view, name='cart_view'),
    path('register/', views.RegisterView.as_view(), name='auth_register'),
    path('token/', views.MyTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('chatbot/', views.chatbot, name='chatbot'),
    path('my-orders/', views.my_orders, name='my_orders'),
    path('confirm-order/', views.confirm_order, name='confirm_order'),
    path('upload-crop/', views.upload_crop, name='upload_crop'),
    path("<int:pk>/",CropDetailView.as_view(),  name="detail"),
    # User dashboard
    path("dashboard/",          DashboardView.as_view(),   name="dashboard"),
    path("dashboard/add/",      CropCreateView.as_view(),  name="add"),
    path("dashboard/<int:pk>/edit/",   CropUpdateView.as_view(),  name="edit"),
    path("dashboard/<int:pk>/delete/", CropDeleteView.as_view(),  name="delete"),
    path('add-to-cart/<int:crop_id>/', views.add_to_cart, name='add_to_cart'),
    path('direct-order/<int:crop_id>/', views.direct_order, name='direct_order'),
    path('chat/<int:seller_id>/', views.chat_with_seller, name='chat_with_seller'),
]
