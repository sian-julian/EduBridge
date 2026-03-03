from django.contrib import admin
from .models import SystemLog


@admin.register(SystemLog)
class SystemLogAdmin(admin.ModelAdmin):
    list_display = ['level', 'category', 'message', 'user', 'created_at']
    list_filter = ['level', 'category', 'created_at']
    search_fields = ['message', 'user__username']
    readonly_fields = ['user', 'level', 'category', 'message', 'ip_address', 'metadata', 'created_at']
