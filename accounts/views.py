from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth import login, authenticate, logout
from django.contrib.auth.forms import UserCreationForm
from .forms import CustomAuthenticationForm
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm
from django.contrib.auth import login, logout, authenticate
from django.contrib.auth import login as auth_login, logout as auth_logout


# Assuming you have a Product model. If not, remove the line below.
# from .models import Product 

# Home Page
def home(request):
    return render(request, 'index.html')

# Crops Page
def crops(request):
    return render(request, "crops.html")

# Cart Page
def cart(request):
    return render(request, "cart.html")

# Checkout Page
def checkout(request):
    return render(request, "checkout.html")

# Dashboard Page
def dashboard(request):
    return render(request, 'dashboard.html', {"products": []}) # Pass an empty list as a placeholder

# Product Detail Page
def product_detail(request):
    return render(request, "product-detail.html")

# Services Page
def services(request):
    return render(request, "services.html")

# -------------------- SIGNUP VIEW --------------------
def signup_view(request):
    if request.method == "POST":
        form = UserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            auth_login(request, user)   # user ko auto login kar de
            messages.success(request, "Signup successful! 🎉 Welcome!")
            return redirect("home")     # signup ke baad home par bhej do
        else:
            messages.error(request, "Signup failed. Please check the form.")
    else:
        form = UserCreationForm()
    return render(request, "login.html", {"form": form, "form_type": "signup"})


# -------------------- LOGIN VIEW --------------------
def login_view(request):
    if request.method == "POST":
        form = AuthenticationForm(request, data=request.POST)
        if form.is_valid():
            user = form.get_user()
            auth_login(request, user)   # user ko login karo
            messages.success(request, f"Welcome back {user.username}! 🎉")
            return redirect("dashboard")  # login ke baad dashboard pe bhejo
        else:
            messages.error(request, "Invalid username or password.")
    else:
        form = AuthenticationForm()
    return render(request, "login.html", {"form": form, "form_type": "login"})


# -------------------- LOGOUT VIEW --------------------
def logout_view(request):
    auth_logout(request)
    messages.info(request, "You have been logged out successfully.")
    return redirect("home")


# Login Backend
def user_login(request):
    if request.method == "POST":
        form = CustomAuthenticationForm(request, data=request.POST)
        if form.is_valid():
            email = form.cleaned_data.get('email')
            password = form.cleaned_data.get('password')
            user = authenticate(request, email=email, password=password)  # Use email for authentication
            if user:
                login(request, user)
                messages.success(request, "You have been logged in successfully!")
                return redirect('dashboard') # THIS IS THE CORRECT LINE
            else:
                messages.error(request, "Invalid email or password.")
    else:
        form = CustomAuthenticationForm()
    return render(request, 'login.html', {'form': form})

