# crops/serializers.py

from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Crop  # ✅ Crop model ko import karein
from accounts.models import User  # ✅ Yeh line use karein
from rest_framework import serializers

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email']

class RegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['username', 'email', 'password']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )
        return user

# ✅ Yeh CropSerializer class abhi add karein
class CropSerializer(serializers.ModelSerializer):
    class Meta:
        model = Crop
        fields = ['id', 'name', 'description', 'price', 'quantity', 'location', 'category', 'image', 'user']
        read_only_fields = ['user'] # User field sirf read-only hoga, yeh automatically set hoga