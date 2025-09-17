from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth import login, authenticate, logout
from django.core.mail import send_mail
from django.conf import settings
from django.contrib.auth.forms import UserCreationForm
from .forms import CustomAuthenticationForm
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm
from django.contrib.auth import login, logout, authenticate
from django.contrib.auth import get_user_model,login as auth_login, logout as auth_logout
from crops.models import Crop, ChatMessage
import random
from django.db.models import Count, Sum, F
User = get_user_model()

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
    tab = request.GET.get('tab', None)

    # Seller ke products aur unka orders/revenue
    top_products = (
        Crop.objects.filter(seller=request.user)
        .annotate(
            orders_count=Count("orderitem", distinct=True),
            revenue=Sum(F("orderitem__quantity") * F("orderitem__price"))
        )
    )

    # User ke messages (sent or received)
    user_messages = ChatMessage.objects.filter(
        Q(sender=request.user) | Q(receiver=request.user)
    ).order_by("-timestamp")

    return render(request, "dashboard.html", {
        "tab": tab,
        "top_products": top_products,
        "user_messages": user_messages  # rename to avoid conflict
    })

# Product Detail Page
def product_detail(request):
    return render(request, "product-detail.html")

# Services Page
def services(request):
    return render(request, "services.html")


# -------------------- SIGNUP VIEW --------------------
# ---------------- Signup View ---------------- #
def signup_view(request):
    if request.method == "POST":
        email = request.POST.get("email")
        password = request.POST.get("password")

        if not email or not password:
            messages.error(request, "Email and password are required.")
            return redirect("signup")

        if User.objects.filter(email=email).exists():
            messages.error(request, "Email already registered. Try logging in.")
            return redirect("login")

        # Create inactive user
        user = User.objects.create_user(email=email, password=password, is_active=False)

        # Generate 6-digit OTP
        otp = random.randint(100000, 999999)

        # Save OTP in session (you can also save in DB if needed)
        request.session['signup_email'] = email
        request.session['signup_otp'] = str(otp)

        # Send OTP Email
        send_mail(
            subject="Your OTP Code - Al Duha",
            message=f"Your OTP code is {otp}",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
        )

        messages.info(request, "We sent you an OTP. Please verify your email.")
        return redirect("verify_otp")

    return render(request, "login.html", {"form_type": "signup"})


# ---------------- OTP Verification View ---------------- #
def verify_otp_view(request):
    if request.method == "POST":
        entered_otp = request.POST.get("otp")
        email = request.session.get("signup_email")
        otp = request.session.get("signup_otp")

        if entered_otp == otp:
            try:
                user = User.objects.get(email=email)
                user.is_active = True
                user.save()

                # Auto login
                auth_login(request, user)
                messages.success(request, "Signup successful! 🎉 Welcome!")
                
                # Clear session
                del request.session['signup_email']
                del request.session['signup_otp']

                return redirect("home")
            except User.DoesNotExist:
                messages.error(request, "Something went wrong. Please try again.")
                return redirect("signup")
        else:
            messages.error(request, "Invalid OTP. Please try again.")
            return redirect("verify_otp")

    return render(request, "verify_otp.html")

# -------------------- LOGIN VIEW --------------------
def login_view(request):
    print(request.method)
    if request.method == "POST":
        form = AuthenticationForm(request, data=request.POST)
        if form.is_valid():
            print('form is valid')
            user = form.get_user()
            auth_login(request, user)   # user ko login karo
            messages.success(request, f"Welcome back {user.username}! 🎉")
            return redirect("dashboard")  # login ke baad dashboard pe bhejo
        else:
            print('form issue')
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

        email = request.POST.get('email')
        password = request.POST.get('password')
        user = authenticate(request, email=email, password=password)  # Use email for authentication
        if user:
            login(request, user)
            messages.success(request, "You have been logged in successfully!")
            return redirect('dashboard') # THIS IS THE CORRECT LINE
        else:
            messages.error(request, "Invalid email or password.")
            return render(request, 'login.html')
            
    else:
        return render(request, 'login.html')
        

