# crops/views.py
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from .models import Crop, Category, CropImage
from accounts.models import User # Aapka custom User model
from rest_framework import generics, status
from rest_framework.response import Response
from .serializers import RegisterSerializer, CropSerializer # CropSerializer import kiya gaya
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.permissions import AllowAny, IsAuthenticatedOrReadOnly
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin
from django.views.generic import ListView, CreateView, UpdateView, DeleteView, DetailView, TemplateView
from django.urls import reverse_lazy
from django.contrib import messages
from django.shortcuts import get_object_or_404
from .forms import CropForm
from django.contrib import messages
from django.db import transaction
from .models import Service
from django.core.files.uploadedfile import UploadedFile

MAX_IMAGES = 4
MAX_IMAGE_SIZE = 5 * 1024 * 1024   # 5 MB
ALLOWED_IMAGE_TYPES = ('image/jpeg', 'image/png', 'image/webp')

# --- Web Views for Regular HTML/CSS/JS (forms ke liye) ---
DELIVERY_CHARGE = 400

# Public list (all active crops)
class CropListView(ListView):
    model = Crop
    template_name = "crops.html"
    context_object_name = "crops"
    paginate_by = 12

    def get_queryset(self):
        return Crop.objects.filter(is_active=True).select_related("category", "user").order_by("-created_at")

# Public detail
class CropDetailView(DetailView):
    model = Crop
    template_name = "product_detail.html"
    context_object_name = "crop"
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        crop = self.get_object()
        # Example: category based related products
        context["related_crops"] = Crop.objects.filter(
            category=crop.category
        ).exclude(id=crop.id)[:3]  # same category, exclude current crop
        return context

# User Dashboard (only user's own crops)
class DashboardView(LoginRequiredMixin, TemplateView):
    template_name = "dashboard.html"

    def get_context_data(self, **kwargs):
        ctx = super().get_context_data(**kwargs)
        ctx["my_crops"] = Crop.objects.filter(user=self.request.user).order_by("-created_at")
        return ctx

# Create
class CropCreateView(LoginRequiredMixin, CreateView):
    model = Crop
    form_class = CropForm
    template_name = "crops.html"
    success_url = reverse_lazy("crops:dashboard")

    def form_valid(self, form):
        instance = form.save(commit=False)
        instance.user = self.request.user          # owner
        instance.created_by = self.request.user    # who created
        # optionally: instance.status = "pending"   # moderation flow
        instance.save()
        messages.success(self.request, "Crop created successfully.")
        return super().form_valid(form)

# Ownership check mixin
class OwnerRequiredMixin(UserPassesTestMixin):
    def test_func(self):
        obj = self.get_object()
        return obj.user == self.request.user

    def handle_no_permission(self):
        messages.error(self.request, "You don’t have permission to modify this item.")
        return super().handle_no_permission()

# Update
class CropUpdateView(LoginRequiredMixin, OwnerRequiredMixin, UpdateView):
    model = Crop
    form_class = CropForm
    template_name = "crops.html"
    success_url = reverse_lazy("crops:dashboard")

    def form_valid(self, form):
        messages.success(self.request, "Crop updated successfully.")
        return super().form_valid(form)

# Delete
class CropDeleteView(LoginRequiredMixin, OwnerRequiredMixin, DeleteView):
    model = Crop
    template_name = "crops.html"
    success_url = reverse_lazy("crops:dashboard")

    def delete(self, request, *args, **kwargs):
        messages.success(self.request, "Crop deleted successfully.")
        return super().delete(request, *args, **kwargs)
    
    
def upload_crop_view(request):
    return render(request, "crops.html")

def crops_list(request):
    crops = Crop.objects.all().order_by('-uploaded_at').select_related('category', 'seller')
    print(crops)# sab crops latest first
    return render(request, 'crops.html', {'crops': crops})


def add_crop(request):
    if request.method == "POST":
        form = CropForm(request.POST, request.FILES)
        if form.is_valid():
            form.save()
            return redirect('crops')  # crops page ka name apke url me hona chahiye
    else:
        form = CropForm()
    return render(request, 'upload_crop.html', {'form': form})


# ✅ Upload Crop View
@login_required
@transaction.atomic
def upload_crop(request):
    """ Allow authenticated users (admin or normal) to upload crops with up to 4 images """
    if request.method == "POST":
        form = CropForm(request.POST, request.FILES)
        files = request.FILES.getlist("images")

        if form.is_valid():
            # Check image count
            if len(files) > MAX_IMAGES:
                messages.error(request, f"You can upload up to {MAX_IMAGES} images only.")
                return redirect("crops:upload_crop")

            crop = form.save(commit=False)
            crop.seller = request.user
            crop.save()

            # Save images
            for file in files:
                if isinstance(file, UploadedFile):
                    # Validate size
                    if file.size > MAX_IMAGE_SIZE:
                        messages.error(request, f"{file.name} is too large (max 5MB).")
                        continue

                    # Validate type
                    if file.content_type not in ALLOWED_IMAGE_TYPES:
                        messages.error(request, f"{file.name} is not a valid image type.")
                        continue

                    # Save image
                    CropImage.objects.create(crop=crop, image=file)

            messages.success(request, "✅ Crop uploaded successfully!")
            return redirect("crops:crops_list")  # apna crop list view ka naam lagana

        else:
            messages.error(request, "❌ Please correct the errors in the form.")
    else:
        form = CropForm()

    return render(request, "upload_crop.html", {
        "form": form,
        "max_images": MAX_IMAGES,
        "MAX_IMAGE_SIZE": MAX_IMAGE_SIZE,
    })

# Add to cart function
def add_to_cart(request, crop_id):
    crop = get_object_or_404(Crop, id=crop_id)
    # Yahan aap cart logic likh sakte ho
    return redirect('crops')

def direct_order(request, crop_id):
    crop = get_object_or_404(Crop, id=crop_id)
    # order logic yahan
    return redirect('crops')

def chat_with_seller(request, seller_id):
    # chat logic yahan
    return render(request, 'chat.html', {'seller_id': seller_id})

# Remove product from cart
def remove_from_cart(request, crop_id):
    cart = request.session.get("cart", {})
    crop_id_str = str(crop_id)
    if crop_id_str in cart:
        del cart[crop_id_str]
        request.session["cart"] = cart
    return redirect('crops:cart_view')

# Show cart page
def view_cart(request):
    cart = request.session.get('cart', {})
    delivery_charge = sum(item.get('delivery_charge', 0) for item in cart.values())
    subtotal = sum(item['price'] * item['quantity'] for item in cart.values())
    total = subtotal + delivery_charge

    return render(request, 'crops:cart.html', {
        'cart': cart,
        'subtotal': subtotal,
        'delivery_charge': delivery_charge,
        'total': total
    })
    
@login_required
def direct_order(request, crop_id):
    crop = get_object_or_404(Crop, id=crop_id)

    if request.method == "POST":
        quantity = int(request.POST.get("quantity", 1))

        # Basic calculation
        subtotal = crop.price * quantity
        delivery_charge = 200   # fix ya db se le sakte ho
        total = subtotal + delivery_charge

        # Yahan tum order model me save bhi kar sakte ho
        # agar tumne Order model banaya hai to:
        # Order.objects.create(user=request.user, crop=crop, quantity=quantity, total_price=total)

        return render(request, "crops/order_success.html", {
            "crop": crop,
            "quantity": quantity,
            "subtotal": subtotal,
            "delivery_charge": delivery_charge,
            "total": total,
        })

    return render(request, "crops/direct_order.html", {"crop": crop})


@login_required
@csrf_exempt
def chatbot(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        message = data.get('message', '').lower()

        # Simple bot logic (customize karo apne mutabiq)
        if 'delivery' in message:
            reply = "Delivery charges Rs. 200. Hum aapka order jaldi deliver karenge!"
        elif 'price' in message:
            reply = "Humare sab crops ki prices website pe maujood hain."
        elif 'hello' in message or 'hi' in message:
            reply = "Assalamualaikum! Kaise madad kar sakta hoon?"
        else:
            reply = "Maaf kijiye, main sirf basic sawalon ke jawab de sakta hoon."

        return JsonResponse({'reply': reply})
    return JsonResponse({'reply': 'Invalid request method.'})

@login_required
def my_orders(request):
    orders = Order.objects.filter(user=request.user).order_by('-created_at')
    return render(request, 'my_orders.html', {'orders': orders})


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
    
@login_required
@transaction.atomic
def update_profile(request):
    if request.method == 'POST':
        # Get the related Profile object for the logged-in user
        user_profile = request.user.profile
        
        # Update the fields based on the form data
        user_profile.full_name = request.POST.get('full_name', '')
        user_profile.business_name = request.POST.get('business_name', '')
        user_profile.bio = request.POST.get('bio', '')
        user_profile.phone_number = request.POST.get('phone_number', '')
        user_profile.city = request.POST.get('city', '')
        user_profile.province = request.POST.get('province', '')
        
        # Save the updated profile information
        user_profile.save()
        
        # Add a success message to display on the next page
        messages.success(request, 'Aapki profile kamyabi se update ho gayi hai!')
        
    # Redirect back to the dashboard page after the update
    return redirect('dashboard')

@login_required
@transaction.atomic
def update_profile_picture(request):
    if request.method == 'POST' and 'profile_picture' in request.FILES:
        user_profile = request.user.profile
        
        # Get the uploaded file and save it
        user_profile.profile_picture = request.FILES['profile_picture']
        
        # Save the profile to update the picture
        user_profile.save()
        
        # Add a success message
        messages.success(request, 'Aapki profile picture kamyabi se badal di gayi hai!')
        
    return redirect('dashboard')

def services_list(request):
    services = Service.objects.filter(is_active=True)
    return render(request, 'services.html', {'services': services})

class ServiceDetailView(DetailView):
    model = Service
    template_name = "service_detail.html"
    context_object_name = "service"