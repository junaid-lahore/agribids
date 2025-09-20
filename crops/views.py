# crops/views.py
from django.shortcuts import render, redirect, get_object_or_404
from django.utils import timezone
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
from .forms import CropForm, AgritourismStayForm, AgritourismReviewForm
from django.contrib import messages
from django.db import transaction
from .models import Service, AgritourismStay, AgritourismMedia, AgritourismBooking, AgritourismMessage, Order
from django.core.files.uploadedfile import UploadedFile
from .models import Order, OrderItem
from .models import Crop, ChatMessage
from .models import Crop, Bid, BidderPayment
from .models import Auction
from django.db.models import Q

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

        # Seller-specific items: agritourism bookings and messages
        seller_bookings = AgritourismBooking.objects.filter(stay__seller=self.request.user).order_by('-created_at')
        seller_messages = AgritourismMessage.objects.filter(stay__seller=self.request.user).order_by('-created_at')

        ctx['seller_bookings'] = seller_bookings
        ctx['seller_messages'] = seller_messages
        ctx['today_orders_count'] = seller_bookings.filter(created_at__date=timezone.now().date()).count() if seller_bookings is not None else 0
        ctx['new_messages_count'] = seller_messages.filter(seller_read=False).count() if seller_messages is not None else 0

        # Conversations grouping for dashboard UI (group by sender or sender_name)
        conv_map = {}
        for msg in seller_messages:
            key = msg.sender.id if msg.sender else f"guest-{msg.sender_name}"
            if key not in conv_map:
                conv_map[key] = {
                    'id': key,
                    'user': msg.sender if msg.sender else type('Guest', (), {'full_name': msg.sender_name, 'email': msg.sender_name}),
                    'messages': [],
                    'last_message': msg,
                    'unread_messages': 0,
                }
            conv_map[key]['messages'].append(msg)
            conv_map[key]['last_message'] = msg
            if not msg.seller_read:
                conv_map[key]['unread_messages'] += 1

        # Create lightweight wrapper so template can call conversation.messages.all
        class MsgWrapper:
            def __init__(self, msgs):
                self._msgs = list(msgs)
            def all(self):
                return self._msgs

        seller_conversations = []
        for key, val in conv_map.items():
            # replace messages list with wrapper
            val['messages'] = MsgWrapper(val['messages'])
            seller_conversations.append(val)

        # Active conversation selection from request param
        active_conv_id = self.request.GET.get('conversation')
        active_conversation = None
        if active_conv_id:
            for c in seller_conversations:
                if str(c['id']) == str(active_conv_id):
                    active_conversation = c
                    break

        ctx['seller_conversations'] = seller_conversations
        ctx['active_conversation'] = active_conversation

        # Provide buyer-side orders (the existing Order model)
        buyer_orders = Order.objects.filter(user=self.request.user).order_by('-created_at')
        ctx['orders'] = buyer_orders

        # Also expose buyer_orders under buyer_orders for template sections
        ctx['buyer_orders'] = buyer_orders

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
                    if file.content_type not in ALLOWED_IMAGE_TYPES:[
                        # Images
                        "image/jpeg",
                        "image/png",
                        "image/gif",
                        "image/webp",

                        # Videos
                        "video/mp4",
                        "video/avi",
                        "video/mov",
                        "video/mpeg",
                        "video/webm",
                    ]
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
    crop = Crop.objects.get(id=crop_id)
    cart = request.session.get('cart', {})

    if str(crop_id) in cart:
        cart[str(crop_id)]['quantity'] += 1
    else:
        image_url = crop.crop_image.url if crop.crop_image else '/static/images/products/product-placeholder.svg'
        cart[str(crop_id)] = {
            'id': crop.id,
            'name': crop.name,
            'price': float(crop.price),
            'quantity': 1,
            'image_url': image_url
        }

    request.session['cart'] = cart
    messages.success(request, f"{crop.name} added to cart!")

    return redirect(request.META.get("HTTP_REFERER", "crops:crops_list"))

def direct_order(request, crop_id):
    crop = get_object_or_404(Crop, id=crop_id)
    # order logic yahan
    return redirect('crops')

def chat_with_seller(request, crop_id):
    crop = get_object_or_404(Crop, id=crop_id)
    seller = crop.seller

    if request.method == "POST":
        content = request.POST.get("content")
        if content:
            ChatMessage.objects.create(
                crop=crop,
                sender=request.user,
                receiver=seller,
                content=content
            )
        return redirect("crops:chat_with_seller", crop_id=crop.id)

    messages = ChatMessage.objects.filter(crop=crop).order_by("timestamp")
    return render(request, "chat.html", {"crop": crop, "seller": seller, "messages": messages})

# Remove product from cart
def remove_from_cart(request, crop_id):
    cart = request.session.get('cart', {})
    if str(crop_id) in cart:
        del cart[str(crop_id)]
        request.session['cart'] = cart
        request.session.modified = True
    return redirect('crops:cart_view')

def update_cart(request):
    if request.method == "POST":
        product_id = request.POST.get("product_id")
        action = request.POST.get("action")

        cart = request.session.get("cart", {})

        if product_id in cart:
            if action == "increase":
                cart[product_id]["quantity"] += 1
            elif action == "decrease":
                cart[product_id]["quantity"] -= 1
                if cart[product_id]["quantity"] <= 0:
                    del cart[product_id]

        request.session["cart"] = cart
        request.session.modified = True

    return redirect("crops:cart_view")


# Show cart page
def cart_view(request):
    cart = request.session.get("cart", {})
    subtotal = sum(item["price"] * item["quantity"] for item in cart.values())
    shipping = 100 if subtotal > 0 else 0
    total = subtotal + shipping

    cart_total = {
        "subtotal": subtotal,
        "shipping": shipping,
        "total": total,
    }

    # har product ka subtotal add kar rahe hain
    for item in cart.values():
        item["subtotal"] = item["price"] * item["quantity"]

    return render(request, "cart.html", {"cart": cart, "cart_total": cart_total})

def order_success(request, order_id=None):
    if order_id:
        order = get_object_or_404(Order, id=order_id, user=request.user)
    else:
        # fallback logic, ya redirect to my-orders
        return redirect('crops:my_orders')
    return render(request, "order_success.html", {"order": order})

  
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
    agribookings = AgritourismBooking.objects.filter(buyer=request.user).order_by('-created_at')
    return render(request, 'my_orders.html', {'orders': orders, 'agribookings': agribookings})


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

    
def checkout_view(request):
    cart = request.session.get("cart", {})  # session cart
    if not cart:
        messages.error(request, "Your cart is empty.")
        return redirect("crops:crop_list")

    if request.method == "POST":
        full_name = request.POST.get("fullName")
        phone_number = request.POST.get("phoneNumber")
        email = request.POST.get("email")
        province = request.POST.get("province")
        city = request.POST.get("city")
        address = request.POST.get("address")
        landmark = request.POST.get("landmark")
        payment_method = request.POST.get("paymentMethod", "Cash on Delivery")

        # Calculate totals
        subtotal = 0
        for crop_id, item in cart.items():
            crop = Crop.objects.get(id=crop_id)
            subtotal += crop.price * item["quantity"]

        shipping = 0  # static for now
        discount = 0  # add later
        total = subtotal + shipping - discount

        try:
            with transaction.atomic():
                order = Order.objects.create(
                    user=request.user,
                    full_name=full_name,
                    phone_number=phone_number,
                    email=email,
                    province=province,
                    city=city,
                    address=address,
                    landmark=landmark,
                    payment_method=payment_method,
                    subtotal=subtotal,
                    shipping=shipping,
                    discount=discount,
                    total=total,
                )

                # Add order items
                for crop_id, item in cart.items():
                    crop = Crop.objects.get(id=crop_id)
                    OrderItem.objects.create(
                        order=order,
                        crop=crop,
                        quantity=item["quantity"],
                        price=crop.price,
                    )

                # Clear cart after order
                request.session["cart"] = {}
                messages.success(request, "Your order has been placed successfully!")

                return redirect('crops:order_success', order_id=order.id)

        except Exception as e:
            messages.error(request, f"Error while placing order: {str(e)}")

    return render(request, "checkout.html", {"cart": cart})

def confirm_order(request):
    # logic yahan
    return render(request, 'confirm_order.html')


# --- Agritourism ---
@login_required
@transaction.atomic
def add_agritourism(request):
    if request.method == 'POST':
        form = AgritourismStayForm(request.POST, request.FILES)
        files = request.FILES.getlist('media')
        if form.is_valid():
            stay = form.save(commit=False)
            stay.seller = request.user
            stay.save()
            form.save_m2m()
            for f in files:
                if isinstance(f, UploadedFile):
                    AgritourismMedia.objects.create(stay=stay, file=f)
            messages.success(request, 'Agritourism listing added successfully!')
            return redirect('crops:agritourism_list')
        messages.error(request, 'Please correct the errors in the form.')
    else:
        form = AgritourismStayForm()
    return render(request, 'agritourism_upload.html', {'form': form})

def agritourism_list(request):
    stays = AgritourismStay.objects.filter(is_active=True).select_related('seller').prefetch_related('media', 'facilities')
    q = request.GET.get('q')
    if q:
        stays = stays.filter(title__icontains=q)

    # Provide 10 sample Agritourism card data for demonstration/sampling purposes
    image_urls = [
        'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=60',
        'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=60',
        'https://images.unsplash.com/photo-1503264116251-35a269479413?auto=format&fit=crop&w=800&q=60',
        'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=60',
        'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=800&q=60',
    ]

    sample_cards = []
    sample_facilities = [
        ['Free WiFi', 'Breakfast', 'Guided Tour'],
        ['Pet Friendly', 'Bonfire', 'Horse Riding'],
        ['Pool', 'Lake View', 'Breakfast'],
        ['Organic Meals', 'Farm Visit', 'Cow Milking'],
        ['Hiking', 'Bird Watching', 'Yoga Session'],
    ]

    for i in range(1, 11):
        idx = (i - 1) % len(image_urls)
        sample_cards.append({
            'title': f'Farm Stay {i}',
            'price_per_night': 2500 + i * 100,
            'price_unit': 'per night',
            'location': f'Village {i}',
            'capacity': (2 + i % 4),
            'image_url': image_urls[idx],
            'facilities': sample_facilities[idx],
        })

    return render(request, 'agritourism_list.html', {'stays': stays})


def demo_agritourism_submit(request):
    """Accept POST from sample demo cards. Validate but do NOT save to DB (demo only)."""
    if request.method != 'POST':
        return redirect(request.META.get('HTTP_REFERER', '/'))

    # build data dict expected by the form
    data = {
        'title': request.POST.get('title', ''),
        'description': request.POST.get('description', ''),
        'location': request.POST.get('location', ''),
        'capacity': request.POST.get('capacity', ''),
        'price_per_night': request.POST.get('price_per_night', ''),
        'price_unit': request.POST.get('price_unit', ''),
    }

    form = AgritourismStayForm(data)
    if form.is_valid():
        messages.success(request, 'Demo form submitted successfully (not saved).')
    else:
        errors = []
        for field, errs in form.errors.items():
            errors.append(f"{field}: {'; '.join(errs)}")
        messages.error(request, 'Demo submission has errors: ' + ' | '.join(errors))

    return redirect(request.META.get('HTTP_REFERER', '/'))


@login_required
def agritourism_book(request, pk):
    stay = get_object_or_404(AgritourismStay, pk=pk)
    if request.method == 'POST':
        name = request.POST.get('name')
        city = request.POST.get('city')
        address = request.POST.get('address')
        contact = request.POST.get('contact')

        if not name or not contact:
            messages.error(request, 'Name and contact number are required.')
            return redirect('crops:agritourism_book', pk=pk)

        booking = AgritourismBooking.objects.create(
            stay=stay,
            buyer=request.user,
            buyer_name=name,
            city=city or '',
            address=address or '',
            contact_number=contact,
            status='Pending'
        )

        messages.success(request, 'Booking sent to seller. You will find it in My Orders.')
        return redirect('crops:my_orders')

    return render(request, 'agritourism_book.html', {'stay': stay})


@login_required
def agritourism_message_create(request, pk):
    stay = get_object_or_404(AgritourismStay, pk=pk)

    if request.method == 'POST':
        sender_name = request.user.get_full_name() or request.user.username
        text = request.POST.get('message')
        if not text:
            messages.error(request, 'Message cannot be empty.')
            return redirect('crops:agritourism_detail', pk=pk)

        AgritourismMessage.objects.create(
            stay=stay,
            sender=request.user,
            sender_name=sender_name,
            text=text,
        )
        messages.success(request, 'Message sent to seller.')
        return redirect('crops:agritourism_detail', pk=pk)

    # If GET, redirect to detail
    return redirect('crops:agritourism_detail', pk=pk)


@login_required
def send_message(request, conv_id):
    """Seller replies to a conversation (conv_id is either user id or guest-... key)."""
    if request.method != 'POST':
        return redirect('crops:dashboard')

    text = request.POST.get('message')
    if not text:
        messages.error(request, 'Message cannot be empty.')
        return redirect('crops:dashboard')

    # find a message in this conversation to determine stay
    if str(conv_id).startswith('guest-'):
        # guest conversation: find by sender_name
        sender_name = conv_id.split('guest-')[1]
        msg = AgritourismMessage.objects.filter(sender__isnull=True, sender_name=sender_name, stay__seller=request.user).order_by('-created_at').first()
    else:
        # conv_id is user id
        msg = AgritourismMessage.objects.filter(sender__id=conv_id, stay__seller=request.user).order_by('-created_at').first()

    if not msg:
        messages.error(request, 'Conversation not found.')
        return redirect('crops:dashboard')

    # create reply as seller
    AgritourismMessage.objects.create(
        stay=msg.stay,
        sender=request.user,
        sender_name=request.user.get_full_name() or request.user.username,
        text=text,
        seller_read=True,
    )

    messages.success(request, 'Reply sent.')
    return redirect(f"?tab=seller-messages&conversation={conv_id}")

def agritourism_detail(request, pk):
    stay = get_object_or_404(AgritourismStay.objects.select_related('seller').prefetch_related('media', 'facilities', 'reviews__user'), pk=pk)
    review_form = AgritourismReviewForm()
    if request.method == 'POST' and request.user.is_authenticated:
        review_form = AgritourismReviewForm(request.POST)
        if review_form.is_valid():
            review = review_form.save(commit=False)
            review.user = request.user
            review.stay = stay
            review.save()
            messages.success(request, 'Review submitted!')
            return redirect('crops:agritourism_detail', pk=pk)
        else:
            messages.error(request, 'Please correct the errors in the review form.')
    # Provide sample cards for the detail page demo as well
    image_urls = [
        'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=60',
        'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=60',
        'https://images.unsplash.com/photo-1503264116251-35a269479413?auto=format&fit=crop&w=800&q=60',
    ]
    sample_cards = []
    for i in range(1, 11):
        sample_cards.append({
            'title': f'Farm Stay {i}',
            'price_per_night': 2500 + i * 100,
            'price_unit': 'per night',
            'location': f'Village {i}',
            'capacity': (2 + i % 4),
            'image_url': image_urls[i % len(image_urls)],
            'facilities': ['Free WiFi', 'Breakfast'] if i % 2 == 0 else ['Pool', 'Bonfire'],
        })

    return render(request, 'agritourism_detail.html', {
        'stay': stay,
        'review_form': review_form,
        'sample_cards': sample_cards,
    })

def bidding_list(request):
    auctions = Auction.objects.all().select_related("crop")  # sab dikhayega
    return render(request, "bidding_list.html", {"auctions": auctions})

def crop_detail(request, crop_id):
    crop = get_object_or_404(Crop, id=crop_id)
    bids = crop.bids.order_by("-amount")[:10]

    return render(request, "crop_detail.html", {
        "crop": crop,
        "bids": bids,
    })

@login_required
def bidding_details(request, auction_id):
    # Fetch auction & crop
    auction = get_object_or_404(Auction, id=auction_id)
    crop = auction.crop

    # Fetch related bids
    bids = Bid.objects.filter(auction=auction).order_by('-created_at')
    current_bid = bids.first().amount if bids.exists() else auction.base_price
    total_bids = bids.count()

    advance_amount = round(float(current_bid) * 0.2, 2)

    if request.method == "POST":
        # Check if request is JSON (from JS/fetch)
        if request.content_type == "application/json":
            import json
            data = json.loads(request.body)
            amount = data.get("amount")
        else:
            # Normal HTML form
            amount = request.POST.get("amount")

        # Convert amount to float
        try:
            amount = float(amount)
        except (ValueError, TypeError):
            messages.error(request, "Invalid amount entered.")
            if request.content_type == "application/json":
                from django.http import JsonResponse
                return JsonResponse({"status": "error", "message": "Invalid amount"})
            return redirect("crops:bidding_details", auction_id=auction.id)

        # --- Bid validations ---
        if timezone.now() > auction.auction_end_time:
            messages.error(request, "Auction has ended for this crop.")
            return redirect("crops:bidding_details", auction_id=auction.id)

        min_required = current_bid + 1000
        if amount < min_required:
            messages.error(request, f"Your bid must be at least PKR {min_required}.")
            return redirect("crops:bidding_details", auction_id=auction.id)

        # --- Payment logic placeholder ---
        # Replace with actual EasyPaisa / JazzCash integration
        payment_successful = True

        if payment_successful:
            # Save bid after successful payment
            Bid.objects.create(
                auction=auction,
                user=request.user,
                amount=amount
            )
            # Optional: update auction status
            auction.status = "active"
            auction.save()
            messages.success(request, f"Bid placed successfully! 20% advance of PKR {advance_amount} paid.")
        else:
            messages.error(request, "Payment failed. Your bid was not placed.")

        return redirect("crops:bidding_details", auction_id=auction.id)
    crop_images = crop.images.all()
    # --- Render page ---
    context = {
        "auction": auction,
        "crop": crop,
        "crop_images": crop_images,
        "bids": bids,
        "current_bid": current_bid,
        "total_bids": total_bids,
        "advance_amount": advance_amount,
    }
    return render(request, "bidding_details.html", context)
