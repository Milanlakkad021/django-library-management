from rest_framework import serializers
from .models import Book
from datetime import date
from .models import Member, Borrowrecord
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password


class MemberSerializer(serializers.ModelSerializer):

    class Meta:
        model = Member
        fields = '__all__'

class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password']
        read_only_fields = ['id']

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)
    
class BookSerializer(serializers.ModelSerializer):
    class Meta:
        model = Book
        fields = ["id", "title", "author", "published_date", "isbn", "cover"]

    def validate_published_date(self, value):
        if value > date.today():
            raise serializers.ValidationError("Published date cannot be in the future.")
        return value

class BorrowRecordSerializer(serializers.ModelSerializer):

    book_title = serializers.CharField(
        source='book.title',
        read_only=True
    )

    member_name = serializers.CharField(
        source='member.name',
        read_only=True
    )

    class Meta:
        model = Borrowrecord
        fields = '__all__'