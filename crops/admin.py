from django.contrib import admin
from django.utils.html import format_html
from .models import Crop, Category

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("id", "name")
    search_fields = ("name",)

@admin.register(Crop)
class CropAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "price", "location", "seller", "uploaded_at")
    readonly_fields = ("seller",)  

    list_filter = ("is_active", "category", "uploaded_at")
    search_fields = ("name", "location", "seller__username")

    def save_model(self, request, obj, form, change):
        """Set seller automatically when creating new Crop"""
        if not obj.pk:
            obj.seller = request.user
            obj.created_by = request.user  # optional, only if field exists
        super().save_model(request, obj, form, change)

    def image_tag(self, obj):
        if obj.crop_image:
            return format_html('<img src="{}" width="50" />', obj.crop_image.url)
        return "No Image"
    image_tag.short_description = 'Image'
