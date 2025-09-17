from django.core.management.base import BaseCommand
from crops.models import Category, Crop
from django.contrib.auth import get_user_model

User = get_user_model()

class Command(BaseCommand):
    help = "Seed initial categories and crops"

    def handle(self, *args, **kwargs):
        # ✅ Default seller banane ka safe tarika
        seller, created = User.objects.get_or_create(email="default@agribids.com")
        if created:
            seller.set_password("admin12345")  # password hash karega
            seller.save()
            self.stdout.write(self.style.SUCCESS("✅ Default seller created"))
        else:
            self.stdout.write(self.style.WARNING("⚠️ Default seller already exists"))

        categories = [
            "Grains", "Vegetables", "Fruits", "Dairy", "Pulses"
        ]
        for cat in categories:
            Category.objects.get_or_create(name=cat)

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
                    "seller": seller,  # ✅ ab seller properly assign hoga
                },
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f"✅ Added {c['name']}"))
            else:
                self.stdout.write(self.style.WARNING(f"⚠️ {c['name']} already exists"))
