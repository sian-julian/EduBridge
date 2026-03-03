from rest_framework import serializers
from .models import Thread, Post, Like


class PostSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    author_role = serializers.CharField(source='author.role', read_only=True)
    like_count = serializers.SerializerMethodField()
    is_liked = serializers.SerializerMethodField()
    replies = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            'id', 'thread', 'content', 'parent',
            'author', 'author_name', 'author_role',
            'like_count', 'is_liked', 'replies',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['author', 'thread', 'created_at', 'updated_at']

    def get_author_name(self, obj):
        full = f"{obj.author.first_name} {obj.author.last_name}".strip()
        return full or obj.author.username

    def get_like_count(self, obj):
        return Like.objects.filter(content_type='post', post=obj).count()

    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Like.objects.filter(user=request.user, content_type='post', post=obj).exists()
        return False

    def get_replies(self, obj):
        if obj.parent is not None:
            return []
        child_replies = Post.objects.filter(parent=obj)
        return PostSerializer(child_replies, many=True, context=self.context).data


class ThreadListSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    author_role = serializers.CharField(source='author.role', read_only=True)
    reply_count = serializers.IntegerField(read_only=True)
    like_count = serializers.SerializerMethodField()
    is_liked = serializers.SerializerMethodField()
    last_activity = serializers.SerializerMethodField()

    class Meta:
        model = Thread
        fields = [
            'id', 'title', 'content', 'course',
            'author', 'author_name', 'author_role',
            'is_pinned', 'is_locked',
            'reply_count', 'like_count', 'is_liked',
            'last_activity', 'created_at',
        ]
        read_only_fields = ['author', 'course', 'created_at']

    def get_author_name(self, obj):
        full = f"{obj.author.first_name} {obj.author.last_name}".strip()
        return full or obj.author.username

    def get_like_count(self, obj):
        return Like.objects.filter(content_type='thread', thread=obj).count()

    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Like.objects.filter(user=request.user, content_type='thread', thread=obj).exists()
        return False

    def get_last_activity(self, obj):
        last_post = obj.posts.order_by('-created_at').first()
        return last_post.created_at if last_post else obj.created_at


class ThreadDetailSerializer(ThreadListSerializer):
    posts = serializers.SerializerMethodField()

    class Meta(ThreadListSerializer.Meta):
        fields = ThreadListSerializer.Meta.fields + ['posts', 'updated_at']

    def get_posts(self, obj):
        top_level = obj.posts.filter(parent=None)
        return PostSerializer(top_level, many=True, context=self.context).data
