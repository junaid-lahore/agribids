from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    CropListView, CropDetailView,
    DashboardView, CropCreateView, CropUpdateView, CropDeleteView
)

app_name = 'crops'

urlpatterns = [
    path('crops-list/', views.crops_list, name='crops_list'),             # Default list page        # Form se crop add
    path('add-crop/', views.add_crop, name='add_crop'), # Manual crop add
    path("remove-from-cart/<int:crop_id>/", views.remove_from_cart, name="remove_from_cart"),
    path("cart/", views.cart_view, name="cart_view"),
    path('register/', views.RegisterView.as_view(), name='auth_register'),
    path('token/', views.MyTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('chatbot/', views.chatbot, name='chatbot'),
    path('my-orders/', views.my_orders, name='my_orders'),
    path('<int:crop_id>/direct-order/', views.direct_order, name='direct_order'),
    path('upload-crop/', views.upload_crop, name='upload_crop'),
    path("<int:pk>/", CropDetailView.as_view(), name="product_detail"),
    path("add-to-cart/<int:crop_id>/", views.add_to_cart, name="add_to_cart"),
    path("chat/<int:crop_id>/", views.chat_with_seller, name="chat_with_seller"),
    path('services/', views.services_list, name='services'),
    path("services/<int:pk>/", views.ServiceDetailView.as_view(), name="service_detail"),
<<<<<<< HEAD
    path("checkout/", views.checkout_view, name="checkout"),
    path('order-success/<int:order_id>/', views.order_success, name='order_success'),  # required version
    path("update-cart/", views.update_cart, name="update_cart"),
    path('confirm-order/', views.confirm_order, name='confirm_order'),
=======

    # Agritourism
    path('agritourism/', views.agritourism_list, name='agritourism_list'),
    path('agritourism/add/', views.add_agritourism, name='add_agritourism'),
    # Demo submission endpoint for sample agritourism forms
    path('agritourism/demo-submit/', views.demo_agritourism_submit, name='agritourism_demo_submit'),
    path('agritourism/<int:pk>/', views.agritourism_detail, name='agritourism_detail'),
    path('agritourism/<int:pk>/book/', views.agritourism_book, name='agritourism_book'),
    path('agritourism/<int:pk>/message/', views.agritourism_message_create, name='agritourism_message'),
    path('send-message/<str:conv_id>/', views.send_message, name='send_message'),

>>>>>>> origin/ismaeel
    # User dashboard
    path("dashboard/",          DashboardView.as_view(),   name="dashboard"),
    path("dashboard/add/",      CropCreateView.as_view(),  name="add"),
    path("dashboard/<int:pk>/edit/",   CropUpdateView.as_view(),  name="edit"),
    path("dashboard/<int:pk>/delete/", CropDeleteView.as_view(),  name="delete"),
    path('add-to-cart/<int:crop_id>/', views.add_to_cart, name='add_to_cart'),
    path('direct-order/<int:crop_id>/', views.direct_order, name='direct_order'),
    path("chat/<int:crop_id>/", views.chat_with_seller, name="chat_with_seller"),
    path('update-profile/', views.update_profile, name='update_profile'),
    path('update-profile-picture/', views.update_profile_picture, name='update_profile_picture'),
]
