from decimal import Decimal
from rest_framework import serializers
from .models import Absence, Expense, Review, User

class MemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "first_name", "last_name", "role"]

class ExpenseSerializer(serializers.ModelSerializer):
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal("0.01"))
    class Meta:
        model = Expense
        fields = ["id", "date", "item", "amount"]
        read_only_fields = ["id"]

class AbsenceSerializer(serializers.ModelSerializer):
    member_name = serializers.SerializerMethodField()
    class Meta:
        model = Absence
        fields = ["id", "date", "member", "member_name"]
        read_only_fields = ["id", "member"]
    def get_member_name(self, obj):
        return obj.member.get_full_name() or obj.member.username

class ReviewSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    rating = serializers.IntegerField(min_value=1, max_value=5)
    text = serializers.CharField(max_length=1000, trim_whitespace=True, allow_blank=False)
    class Meta:
        model = Review
        fields = ["id", "name", "rating", "text", "date"]
        read_only_fields = ["id", "name", "date"]
    def get_name(self, obj):
        return obj.member.get_full_name() or obj.member.username
