# crops/views.py
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from .models import Crop, Category
from .forms import CropForm
from accounts.models import User # Aapka custom User model
from rest_framework import generics, status
from rest_framework.response import Response
from .serializers import RegisterSerializer, CropSerializer # CropSerializer import kiya gaya
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.permissions import AllowAny, IsAuthenticatedOrReadOnly

# --- Web Views for Regular HTML/CSS/JS (forms ke liye) ---

def crops_list(request):
    crops = Crop.objects.filter(is_active=True).order_by('-created_at')
    return render(request, 'crops.html', {'crops': crops})

def crops(request):
    crops = Crop.objects.filter(is_active=True)  # sirf active crops dikhao
    return render(request, 'crops.html', {'crops': crops})

def add_crop(request):
    if request.method == "POST":
        form = CropForm(request.POST, request.FILES)
        if form.is_valid():
            form.save()
            return redirect('crops')  # crops page ka name apke url me hona chahiye
    else:
        form = CropForm()
    return render(request, 'crops/add_crop.html', {'form': form})

@login_required
def upload_crop(request):
    if request.method == 'POST':
        form = CropForm(request.POST, request.FILES)
        if form.is_valid():
            crop = form.save(commit=False)
            crop.user = request.user   # jis user ne upload kiya
            crop.created_by = request.user  # creator bhi wahi
            crop.save()
            return redirect('my_crops')  # user ko apni crops ki list pe bhej do
    else:
        form = CropForm()
    return render(request, 'crops/upload_crop.html', {'form': form})

# Add to cart function
def add_to_cart(request, crop_id):
    crop = get_object_or_404(Crop, id=crop_id)
    cart = request.session.get("cart", {})
    crop_id_str = str(crop.id)
    
    if crop_id_str in cart:
        cart[crop_id_str]["quantity"] += 1
    else:
        cart[crop_id_str] = {
            "name": crop.name,
            "price": float(crop.price),
            "quantity": 1,
        }
    request.session["cart"] = cart
    return redirect("crops:cart_view")

# Remove product from cart
def remove_from_cart(request, crop_id):
    cart = request.session.get("cart", {})
    crop_id_str = str(crop_id)
    if crop_id_str in cart:
        del cart[crop_id_str]
        request.session["cart"] = cart
    return redirect('crops:cart_view')

# Show cart page
def cart_view(request):
    cart = request.session.get("cart", {})
    total = sum(item["price"] * item["quantity"] for item in cart.values())
    return render(request, "cart.html", {"cart": cart, "total": total})

# --- REST Framework Views for API Endpoints ---

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer

class MyTokenObtainPairView(TokenObtainPairView):
    permission_classes = [AllowAny]

class CropListCreateAPIView(generics.ListCreateAPIView):
    queryset = Crop.objects.all()
    serializer_class = CropSerializer
    permission_classes = [IsAuthenticatedOrReadOnly] # Login user he product upload karein

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class MyCropsListAPIView(generics.ListAPIView):
    serializer_class = CropSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        # Sirf logged-in user ki crops dikhaein
        return Crop.objects.filter(user=self.request.user)