from django.contrib import admin
from django.utils.html import format_html
from .models import Crop, Category, CropImage
from .models import Service, ServiceImage

class CropImageInline(admin.TabularInline):
    model = CropImage
    extra = 1  # number of empty image rows shown by default
    max_num = 4  # optional, admin will limit to 4

@admin.register(Crop)
class CropAdmin(admin.ModelAdmin):
    list_display = ('name', 'seller', 'price','location', 'quantity_available', 'is_active')
    inlines = [CropImageInline]

@admin.register(CropImage)
class CropImageAdmin(admin.ModelAdmin):
    list_display = ('crop', 'image')
    
class ServiceAdmin(admin.ModelAdmin):
    list_display = ('title', 'price', 'unit', 'provider')
    search_fields = ('title', 'provider')

admin.site.register(Service, ServiceAdmin)

class ServiceImageInline(admin.TabularInline):
    model = ServiceImage
    extra = 3  # kitne empty image fields show kare by default
    
    admin.site.register(ServiceImage)
