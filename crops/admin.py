from django.contrib import admin
from django.utils.html import format_html
from .models import Crop, CropImage, Auction, Bid, BidderPayment
from .models import Service, ServiceImage, Category


# ---------- Category ----------
@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name',)


# ---------- Crop ----------
class CropImageInline(admin.TabularInline):
    model = CropImage
    extra = 1  # number of empty image rows shown by default
    max_num = 4  # optional, limit to 4 images per crop


@admin.register(Crop)
class CropAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'seller',
        'category',
        'price',
        'location',
        'quantity_available',
        'is_active',
    )
    inlines = [CropImageInline]


@admin.register(CropImage)
class CropImageAdmin(admin.ModelAdmin):
    list_display = ('crop', 'image')


# ---------- Auction ----------
@admin.register(Auction)
class AuctionAdmin(admin.ModelAdmin):
    list_display = ('id', 'crop', 'auction_start_time', 'auction_end_time', 'base_price', 'status')
    list_filter = ('status', 'auction_start_time', 'auction_end_time')


# ---------- Bid ----------
@admin.register(Bid)
class BidAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'amount', 'auction')


# ---------- Bidder Payment ----------
@admin.register(BidderPayment)
class BidderPaymentAdmin(admin.ModelAdmin):
   list_display = ("id", "bid", "amount", "created_at")

# ---------- Services ----------
class ServiceImageInline(admin.TabularInline):
    model = ServiceImage
    extra = 3  # kitne empty image fields show kare by default


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ('title', 'price', 'unit', 'provider')
    search_fields = ('title', 'provider')
    inlines = [ServiceImageInline]


@admin.register(ServiceImage)
class ServiceImageAdmin(admin.ModelAdmin):
    list_display = ('service', 'image')
