from django.core.management.base import BaseCommand
from crops.models import Category, Crop, Auction, CropImage
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import timedelta

User = get_user_model()

class Command(BaseCommand):
    help = "Seed initial categories, crops and auctions"

    def handle(self, *args, **kwargs):
        # ✅ Default seller create / get
        seller, created = User.objects.get_or_create(email="default@agribids.com")
        if created:
            seller.set_password("admin12345")
            seller.save()
            self.stdout.write(self.style.SUCCESS("✅ Default seller created"))
        else:
            self.stdout.write(self.style.WARNING("⚠️ Default seller already exists"))

        # ✅ Categories
        categories = ["Grains", "Vegetables", "Fruits", "Dairy", "Pulses"]
        for cat in categories:
            Category.objects.get_or_create(name=cat)

        # ✅ Crops list
        crops = [
            {"name": "Wheat", "description": "High quality wheat", "price": 2500, "unit": "kg", "category": "Grains"},
            {"name": "Rice", "description": "Premium Basmati rice", "price": 4000, "unit": "kg", "category": "Grains"},
            {"name": "Tomato", "description": "Fresh red tomatoes", "price": 120, "unit": "kg", "category": "Vegetables"},
            {"name": "Potato", "description": "Organic potatoes", "price": 80, "unit": "kg", "category": "Vegetables"},
            {"name": "Apple", "description": "Sweet Kashmiri apples", "price": 200, "unit": "kg", "category": "Fruits"},
            {"name": "Banana", "description": "Fresh ripe bananas", "price": 150, "unit": "dozen", "category": "Fruits"},
            {"name": "Milk", "description": "Pure cow milk", "price": 160, "unit": "liter", "category": "Dairy"},
            {"name": "Cheese", "description": "Fresh dairy cheese", "price": 800, "unit": "kg", "category": "Dairy"},
        ]

        for c in crops:
            category_obj = Category.objects.get(name=c["category"])
            crop_obj, created = Crop.objects.get_or_create(
                name=c["name"],
                defaults={
                    "description": c["description"],
                    "price": c["price"],
                    "unit": c["unit"],
                    "category": category_obj,
                    "seller": seller,
                    "is_active": True,
                },
            )

            if created:
                self.stdout.write(self.style.SUCCESS(f"✅ Added crop: {c['name']}"))

                # ✅ Create an empty CropImage record (no image yet, admin will upload later)
                CropImage.objects.get_or_create(crop=crop_obj)
                self.stdout.write(self.style.SUCCESS(f"🖼️ Placeholder image entry created for {c['name']}"))

            else:
                self.stdout.write(self.style.WARNING(f"⚠️ Crop {c['name']} already exists"))

            # ✅ Auction for each crop
            auction, auction_created = Auction.objects.get_or_create(
                crop=crop_obj,
                defaults={
                    "auction_start_time": timezone.now(),
                    "auction_end_time": timezone.now() + timedelta(days=7),
                    "base_price": c["price"],
                    "status": "active",
                },
            )
            if auction_created:
                self.stdout.write(self.style.SUCCESS(f"🎯 Auction created for {c['name']}"))
            else:
                self.stdout.write(self.style.WARNING(f"⚠️ Auction for {c['name']} already exists"))
