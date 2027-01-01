from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Absence, Expense, Review, User

@admin.register(User)
class MessUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (("Mess role", {"fields": ("role",)}),)
    list_display = ["username", "first_name", "last_name", "role", "is_active"]

admin.site.register(Expense)
admin.site.register(Absence)
admin.site.register(Review)
