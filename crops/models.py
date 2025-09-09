from django.db import models
from django.conf import settings
from django.contrib.auth.models import User
from django.urls import reverse

def get_absolute_url(self):
    return reverse("crops:detail", args=[self.pk])

class Category(models.Model):
    name = models.CharField(max_length=255, unique=True)
    def __str__(self):
        return self.name

class Crop(models.Model):
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    image = models.ImageField(upload_to="crops/", null=True, blank=True)  # 👈 crop_image → image

    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="crops"
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="crops_created",
        null=True, blank=True
    )
    category = models.ForeignKey(
        Category, on_delete=models.SET_NULL, null=True, related_name="crops"
    )

    price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    quantity_available = models.IntegerField(default=0)
    location = models.CharField(max_length=255, default="Unknown")
    delivery_charge = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    is_active = models.BooleanField(default=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=50, default='pending')

    def __str__(self):
        return self.name

    # Pricing & Availability
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    quantity_available = models.IntegerField(default=0)
    location = models.CharField(max_length=255, default="Unknown")

    # Meta Info
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
    delivery_charge = models.DecimalField(max_digits=7, decimal_places=2, default=0) # ✅ Added

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True)

    status = models.CharField(max_length=50, default='pending') # ✅ Optional

    def __str__(self):
        return self.name
    
class Order(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    delivery_address = models.TextField(blank=True, null=True)  # agar address lena ho
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    delivery_charge = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=50, default='Pending')

    def __str__(self):
        return f"Order #{self.id} by {self.user.username}"

class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    crop = models.ForeignKey('Crop', on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)  # price per item

    def __str__(self):
        return f"{self.quantity} x {self.crop.name}"

