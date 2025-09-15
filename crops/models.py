from django.db import models
from django.conf import settings
from django.contrib.auth.models import User
from django.urls import reverse
from django.db.models.signals import post_save
from django.dispatch import receiver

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
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    quantity_available = models.IntegerField(default=0)
    crop_image = models.ImageField(upload_to="crops/", null=True, blank=True)  # primary thumbnail
    price = models.DecimalField(max_digits=10, decimal_places=2)
    location = models.CharField(max_length=255, default="Unknown")
    delivery_charge = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    is_active = models.BooleanField(default=True)
    unit = models.CharField(max_length=50)
    status = models.CharField(max_length=50, default='pending')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    seller = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="crops")
    category = models.ForeignKey('Category', on_delete=models.SET_NULL, null=True, blank=True, related_name="crops")

    def __str__(self):
        return self.name

class CropImage(models.Model):
    crop = models.ForeignKey(Crop, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="crops/gallery/")

    def __str__(self):
        return f"Image for {self.crop.name}"


      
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