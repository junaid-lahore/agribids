from django.contrib import admin
from .models import Category, Crop


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name",)
    search_fields = ("name",)


@admin.register(Crop)
class CropAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "price",
        "quantity",
        "location",
        "user",
        "created_by",
        "category",
        "is_active",
        "created_at",
    )
    list_filter = ("is_active", "category", "created_at")
    search_fields = ("name", "location", "user__username", "created_by__username")

    readonly_fields = ("user", "created_by")

    def save_model(self, request, obj, form, change):
        """
        Jab naya Crop create ho to `user` aur `created_by`
        dono automatically request.user pe set ho jayen.
        """
        if not obj.pk:  # New object
            obj.user = request.user
            obj.created_by = request.user
        super().save_model(request, obj, form, change)
