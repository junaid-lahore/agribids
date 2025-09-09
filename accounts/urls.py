# accounts/urls.py
from django.urls import path
from . import views
from django.contrib.auth import views as auth_views
from django.contrib.auth.views import LogoutView
from .views import signup_view, verify_otp_view

urlpatterns = [
     path('', views.home, name='home'),
    path('crops/', views.crops, name='crops'),
    path('cart/', views.cart, name='cart'),
    path('checkout/', views.checkout, name='checkout'),
    path('dashboard/', views.dashboard, name='dashboard'),
    path('product-detail/', views.product_detail, name='product-detail'),
    path('services/', views.services, name='services'),
    path("signup/", views.signup_view, name="signup"),
    path("login/", views.user_login, name="login"),
    path("logout/", views.logout_view, name="logout"),
    path("verify-otp/", verify_otp_view, name="verify_otp"),
    path('upload-crop/', views.upload_crop_view, name='upload_crop'),
]
   
[ # Password Reset URLs
path("password-reset/",
         auth_views.PasswordResetView.as_view(template_name="password_reset.html"),
         name="password_reset"),

path("password-reset/done/",
         auth_views.PasswordResetDoneView.as_view(template_name="password_reset_done.html"),
         name="password_reset_done"),

path("reset/<uidb64>/<token>/",
         auth_views.PasswordResetConfirmView.as_view(template_name="password_reset_confirm.html"),
         name="password_reset_confirm"),

path("reset/done/",
         auth_views.PasswordResetCompleteView.as_view(template_name="password_reset_complete.html"),
         name="password_reset_complete"),
]
