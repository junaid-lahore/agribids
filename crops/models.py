from django.db import models
from django.conf import settings
from django.contrib.auth.models import User
from django.urls import reverse
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone
from datetime import timedelta

def get_absolute_url(self):
    return reverse("crops:detail", args=[self.pk])

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name

# crops/models.py
from django.conf import settings
from django.db import models

class Crop(models.Model):
    UNIT_CHOICES = [
        ('kg', 'Kilogram'),
        ('g', 'Gram'),
        ('ton', 'Ton'),
        ('bag', 'Bag'),
        ('dozen', 'Dozen'),
        ('piece', 'Piece'),
        ('liter', 'Liter'),
    ]
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    quantity_available = models.IntegerField(default=0)
    crop_image = models.ImageField(upload_to="crops/", null=True, blank=True)  # primary thumbnail
    price = models.DecimalField(max_digits=10, decimal_places=2)  # Buy Now price
    location = models.CharField(max_length=255, default="Unknown")
    delivery_charge = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    is_active = models.BooleanField(default=True)
    unit = models.CharField(max_length=50, choices=UNIT_CHOICES, default='kg')
    category = models.ForeignKey('Category', on_delete=models.SET_NULL, null=True, blank=True, related_name="crops")
    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="crops",
        null=True,
        blank=True
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Location
    address = models.CharField(max_length=255, default="Unknown Location")
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)

    def __str__(self):
        return self.name


# --- Auction Model (sirf auction system ke liye) ---
class Auction(models.Model):
    crop = models.OneToOneField(Crop, on_delete=models.CASCADE, related_name="auction")
    base_price = models.DecimalField(max_digits=12, decimal_places=2)
    auction_start_time = models.DateTimeField(default=timezone.now)
    auction_end_time = models.DateTimeField(default=timezone.now() + timedelta(days=1))
    status = models.CharField(max_length=50, default='pending')

    def is_active(self):
        return self.auction_start_time <= timezone.now() <= self.auction_end_time

    def current_bid(self):
        latest_bid = self.bids.order_by("-amount").first()
        return latest_bid.amount if latest_bid else self.base_price

    def __str__(self):
        return f"Auction for {self.crop.name}"


# --- Bid Model (auction ke liye bids) ---
class Bid(models.Model):
    auction = models.ForeignKey("Auction", on_delete=models.CASCADE,related_name="bids", null=True, blank=True)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return f"{self.user} - {self.amount} on {self.auction.crop.name}"


# --- Bidder Payment (advance payment track karne ke liye) ---
class BidderPayment(models.Model):
    bid = models.OneToOneField(Bid, on_delete=models.CASCADE, null=True, blank=True)  # 👈 abhi ke liye nullable
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)  # 👈 yahan default
    created_at = models.DateTimeField(default=timezone.now)  # 👈 safe migration

    def __str__(self):
        if self.bid and self.bid.crop:
            return f"Payment for {self.bid.crop.name} by {self.bid.user.username}"
        return f"Payment (unlinked)"


# --- Crop Images (multiple gallery images) ---
class CropImage(models.Model):
    crop = models.ForeignKey(Crop, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="crops/gallery/")

    def __str__(self):
        return f"Image for {self.crop.name}"


      
class Order(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="orders")
    full_name = models.CharField(max_length=200)
    phone_number = models.CharField(max_length=20)
    email = models.EmailField(blank=True, null=True)
    province = models.CharField(max_length=100)
    city = models.CharField(max_length=100)
    address = models.TextField()
    landmark = models.CharField(max_length=200)
    payment_method = models.CharField(max_length=50, default="Cash on Delivery")
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    shipping = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    discount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.id} by {self.user.username}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name="items", on_delete=models.CASCADE)
    crop = models.ForeignKey(Crop, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=10, decimal_places=2)

    def get_total_price(self):
        return self.quantity * self.price
    
class Profile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    full_name = models.CharField(max_length=255, blank=True)
    business_name = models.CharField(max_length=255, blank=True)
    bio = models.TextField(blank=True)
    phone_number = models.CharField(max_length=20, blank=True)
    city = models.CharField(max_length=100, blank=True)
    province = models.CharField(max_length=100, blank=True)
    profile_picture = models.ImageField(upload_to='profile_pics/', default='default.jpg', blank=True, null=True)

    def __str__(self):
        return f'{self.user.username} Profile'

# This signal ensures a Profile object is created for every new User
@receiver(post_save, sender=User)
def create_or_update_user_profile(sender, instance, created, **kwargs):
    if created:
        Profile.objects.create(user=instance)
    # The `instance.profile.save()` line is not always needed
    # but can be helpful for consistency
    instance.profile.save()
    
class Service(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    unit = models.CharField(max_length=50, default="per service")
    provider = models.CharField(max_length=200)  # Company ya provider name
    image = models.ImageField(upload_to="services/", blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.title
    
class ServiceImage(models.Model):
    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to='services/')

    def __str__(self):
        return f"Image for {self.service.title}"
    
class ChatMessage(models.Model):
    crop = models.ForeignKey(Crop, on_delete=models.CASCADE, related_name="chat_messages")
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="sent_messages")
    receiver = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="received_messages")
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Message from {self.sender} to {self.receiver} - {self.timestamp}"

# --- Agritourism Models ---
class AgritourismFacility(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name

class AgritourismStay(models.Model):
    seller = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="agritourism_stays")
    title = models.CharField(max_length=200)
    description = models.TextField()
    location = models.CharField(max_length=255)
    capacity = models.PositiveIntegerField(default=1)
    price_per_night = models.DecimalField(max_digits=10, decimal_places=2)
    price_unit = models.CharField(max_length=50, default="per night per person")
    main_image = models.ImageField(upload_to="agritourism/main/", null=True, blank=True)
    facilities = models.ManyToManyField('AgritourismFacility', related_name='stays', blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

class AgritourismMedia(models.Model):
    stay = models.ForeignKey(AgritourismStay, on_delete=models.CASCADE, related_name="media")
    file = models.FileField(upload_to="agritourism/media/")
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Media for {self.stay.title}"

class AgritourismReview(models.Model):
    stay = models.ForeignKey(AgritourismStay, on_delete=models.CASCADE, related_name="reviews")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="agritourism_reviews")
    rating = models.PositiveSmallIntegerField(choices=[(1, '1'), (2, '2'), (3, '3'), (4, '4'), (5, '5')], default=5)
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.stay.title} review by {self.user}"


class AgritourismBooking(models.Model):
    """Stores bookings made by customers for Agritourism stays."""
    stay = models.ForeignKey(AgritourismStay, on_delete=models.CASCADE, related_name='bookings')
    buyer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='agritourism_bookings')
    buyer_name = models.CharField(max_length=255)
    city = models.CharField(max_length=100, blank=True)
    address = models.TextField(blank=True)
    contact_number = models.CharField(max_length=50)
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=50, default='Pending')

    def __str__(self):
        return f"Booking #{self.id} for {self.stay.title} by {self.buyer_name}"


class AgritourismMessage(models.Model):
    """Simple message from customer to seller about a specific agritourism stay."""
    stay = models.ForeignKey(AgritourismStay, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='sent_agritourism_messages')
    sender_name = models.CharField(max_length=255)
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    seller_read = models.BooleanField(default=False)

    def __str__(self):
        return f"Msg #{self.id} for {self.stay.title} from {self.sender_name}"

import logging
from django.core.mail import send_mail

logger = logging.getLogger(__name__)

@receiver(post_save, sender=AgritourismBooking)
def send_seller_booking_email(sender, instance, created, **kwargs):
    """Send an email to the stay seller when a new AgritourismBooking is created."""
    if not created:
        return
    try:
        seller = instance.stay.seller
        seller_email = getattr(seller, 'email', None)
        if not seller_email:
            logger.warning("Seller %s has no email. Skipping booking email for booking %s", seller, instance.id)
            return

        subject = f"New booking for your stay: {instance.stay.title}"
        body_lines = [
            f"Hello {getattr(seller, 'username', 'Seller')},",
            "",
            "You have a new booking for your Agritourism stay. Details below:",
            f"Stay: {instance.stay.title}",
            f"Booked by: {instance.buyer_name}",
            f"Contact number: {instance.contact_number}",
            f"City: {instance.city or 'N/A'}",
            f"Address: {instance.address or 'N/A'}",
            f"Booking ID: {instance.id}",
            f"Booking time: {instance.created_at.strftime('%Y-%m-%d %H:%M:%S')}",
            "",
            "Please log in to your dashboard to view and manage this booking.",
            "",
            "Regards,",
            getattr(settings, 'DEFAULT_FROM_EMAIL', '')
        ]
        message = "\n".join(body_lines)

        from_email = getattr(settings, 'DEFAULT_FROM_EMAIL', None) or getattr(settings, 'EMAIL_HOST_USER', None)
        if not from_email:
            logger.warning("Email from address not configured. Set DEFAULT_FROM_EMAIL or EMAIL_HOST_USER.")
            return

        send_mail(subject, message, from_email, [seller_email], fail_silently=False)
        logger.info("Sent booking email to seller %s for booking %s", seller_email, instance.id)
    except Exception:
        logger.exception("Failed to send booking email for booking %s", instance.id)