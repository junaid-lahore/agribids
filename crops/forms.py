# crops/forms.py
from django import forms
from .models import Crop

class CropForm(forms.ModelForm):
    class Meta:
        model = Crop
        fields = [
            "name",
            "description",
            "image",
            "price",
            "quantity_available",
            "location",
            "category",
            "delivery_charge",
            "is_active",
        ]
