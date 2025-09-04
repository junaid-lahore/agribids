# crops/forms.py
from django import forms
from .models import Crop

class CropForm(forms.ModelForm):
    class Meta:
        model = Crop
        fields = ['name', 'description', 'price', 'quantity', 'location', 'category', 'image']
