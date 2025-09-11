# crops/views.py
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from .models import Crop, Category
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
    template_name = "crops.html"
    context_object_name = "crop"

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
    crops = Crop.objects.all().order_by('-uploaded_at')   # sab crops latest first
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
def upload_crop(request):
    if request.method == "POST":
        name = request.POST.get("name")
        category = request.POST.get("category")
        description = request.POST.get("description")
        price = request.POST.get("price")
        unit = request.POST.get("unit")
        image = request.FILES.get("image")

        if not (name and category and description and price and unit and image):
            messages.error(request, "⚠ Please fill all required fields.")
            return redirect("crops")

        crop = Crop.objects.create(
            name=name,
            category=category,
            description=description,
            price=price,
            unit=unit,
            image=image,
            seller=request.user,
        )
        messages.success(request, "✅ Crop uploaded successfully!")
        return redirect("dashboard")

    return render(request, "upload_crop.html")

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
def cart_view(request):
    cart = request.session.get('cart', {})
    delivery_charge = sum(item.get('delivery_charge', 0) for item in cart.values())
    subtotal = sum(item['price'] * item['quantity'] for item in cart.values())
    total = subtotal + delivery_charge

    return render(request, 'cart.html', {
        'cart': cart,
        'subtotal': subtotal,
        'delivery_charge': delivery_charge,
        'total': total
    })
    
@login_required
def confirm_order(request):
    cart = request.session.get('cart', {})
    if not cart:
        return redirect('crops:cart_view')

    delivery_charge = 200  # ya dynamically calculate karo
    subtotal = sum(item['price'] * item['quantity'] for item in cart.values())
    total = subtotal + delivery_charge

    if request.method == 'POST':
        # Order save karna
        order = Order.objects.create(
            user=request.user,
            total_price=total,
            delivery_charge=delivery_charge,
        )
        # Order items save karo
        for key, item in cart.items():
            crop_obj = Crop.objects.get(id=key)
            OrderItem.objects.create(
                order=order,
                crop=crop_obj,
                quantity=item['quantity'],
                price=item['price'],
            )
        # Cart clear karo
        request.session['cart'] = {}
        return render(request, 'order_success.html', {'order': order})

    return render(request, 'confirm_order.html', {
        'cart': cart,
        'subtotal': subtotal,
        'delivery_charge': delivery_charge,
        'total': total,
    })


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