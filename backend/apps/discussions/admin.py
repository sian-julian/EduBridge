from django.contrib import admin
from .models import Thread, Post, Like


class PostInline(admin.TabularInline):
    model = Post
    extra = 0
    fields = ['author', 'content', 'parent', 'created_at']
    readonly_fields = ['created_at']


@admin.register(Thread)
class ThreadAdmin(admin.ModelAdmin):
    list_display = ['title', 'course', 'author', 'is_pinned', 'is_locked', 'reply_count', 'created_at']
    list_filter = ['is_pinned', 'is_locked', 'course']
    search_fields = ['title', 'content']
    inlines = [PostInline]


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ['thread', 'author', 'content', 'parent', 'created_at']
    list_filter = ['thread']


@admin.register(Like)
class LikeAdmin(admin.ModelAdmin):
    list_display = ['user', 'content_type', 'thread', 'post', 'created_at']
    list_filter = ['content_type']
