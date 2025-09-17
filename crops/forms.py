from django import forms
from .models import Crop, CropImage

class CropForm(forms.ModelForm):
    class Meta:
        model = Crop
        fields = fields = ['name', 'category', 'description', 'price', 'unit', 'quantity_available', 'location', 'delivery_charge', 'crop_image']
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
        image = self.cleaned_data.get('image')
        if image:
            if image.size > 4*1024*1024:
                raise forms.ValidationError("Image file too large ( > 4MB ).")
        return image
    
class CropImageForm(forms.ModelForm):
    class Meta:
        model = CropImage
        fields = ['image']
