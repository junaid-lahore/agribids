from django.contrib import admin
from .models import Category, Crop
from django.utils.html import format_html


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("id", "name")
    search_fields = ("name",)


@admin.register(Crop)
class CropAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "price", "location", "seller", "uploaded_at")
    readonly_fields = ("seller", "created_by")   # ✅ user hata diya

    list_filter = ("is_active", "category", "uploaded_at")
    search_fields = ("name", "location", "seller__username", "created_by__username")

    def save_model(self, request, obj, form, change):
        """Jab naya Crop create ho to seller aur created_by set ho jaye"""
        if not obj.pk:  # New object
            obj.seller = request.user
            obj.created_by = request.user
        super().save_model(request, obj, form, change)
        
    def image_tag(self, obj):
        if obj.crop_image:
            return format_html('<img src="{}" width="50" />', obj.crop_image.url)
        return "No Image"
    image_tag.short_description = 'Image'
