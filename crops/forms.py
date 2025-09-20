from django import forms
from .models import Crop, CropImage, Auction
from .models import AgritourismStay, AgritourismReview, AgritourismFacility


# ---------- Crop Form ----------
class CropForm(forms.ModelForm):
    class Meta:
        model = Crop
        fields = [
            'name',
            'category',
            'description',
            'price',   # normal selling price
            'unit',
            'quantity_available',
            'location',
            'delivery_charge',
            'crop_image',
            'address',
        ]
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control'}),
            'category': forms.Select(attrs={'class': 'form-select'}),
            'description': forms.Textarea(attrs={'class': 'form-control', 'rows': 3}),
            'price': forms.NumberInput(attrs={'class': 'form-control'}),
            'unit': forms.Select(attrs={'class': 'form-select'}),
            'crop_image': forms.ClearableFileInput(attrs={'class': 'form-control'}),
        }

    def clean_price(self):
        price = self.cleaned_data.get('price')
        if price is None or price <= 0:
            raise forms.ValidationError("Price must be greater than zero.")
        return price

    def clean_quantity_available(self):
        quantity = self.cleaned_data.get('quantity_available')
        if quantity is None or quantity < 0:
            raise forms.ValidationError("Quantity must be zero or more.")
        return quantity

    def clean_crop_image(self):
        image = self.cleaned_data.get('crop_image')
        if image:
            if image.size > 4 * 1024 * 1024:
                raise forms.ValidationError("Image file too large ( > 4MB ).")
        return image


# ---------- Crop Image ----------
class CropImageForm(forms.ModelForm):
    class Meta:
        model = CropImage
        fields = ['image']


# ---------- Auction Form ----------
class AuctionForm(forms.ModelForm):
    class Meta:
        model = Auction
        fields = [
            'crop',
            'auction_start_time',
            'auction_end_time',
            'base_price',
            'status',
        ]
        widgets = {
            'auction_start_time': forms.DateTimeInput(attrs={'type': 'datetime-local'}),
            'auction_end_time': forms.DateTimeInput(attrs={'type': 'datetime-local'}),
            'base_price': forms.NumberInput(attrs={'class': 'form-control'}),
            'status': forms.Select(attrs={'class': 'form-select'}),
        }



# ---------- Agritourism ----------
class AgritourismStayForm(forms.ModelForm):
    class Meta:
        model = AgritourismStay
        fields = [
            'title',
            'description',
            'location',
            'capacity',
            'price_per_night',
            'price_unit',
            'main_image',
            'facilities',
        ]
        widgets = {
            'title': forms.TextInput(attrs={'class': 'form-control'}),
            'description': forms.Textarea(attrs={'class': 'form-control', 'rows': 4}),
            'location': forms.TextInput(attrs={'class': 'form-control'}),
            'capacity': forms.NumberInput(attrs={'class': 'form-control', 'min': 1}),
            'price_per_night': forms.NumberInput(attrs={'class': 'form-control', 'step': '0.01'}),
            'price_unit': forms.TextInput(attrs={'class': 'form-control'}),
            'main_image': forms.ClearableFileInput(attrs={'class': 'form-control'}),
            'facilities': forms.CheckboxSelectMultiple(),
        }


class AgritourismReviewForm(forms.ModelForm):
    class Meta:
        model = AgritourismReview
        fields = ['rating', 'comment']
        widgets = {
            'rating': forms.Select(choices=[(i, str(i)) for i in range(1, 6)], attrs={'class': 'form-select'}),
            'comment': forms.Textarea(attrs={'class': 'form-control', 'rows': 3}),
        }


class AgritourismFacilityForm(forms.ModelForm):
    class Meta:
        model = AgritourismFacility
        fields = ['name']
        widgets = {
            'name': forms.TextInput(attrs={'class': 'form-control'}),
        }
