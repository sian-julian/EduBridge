from django.db import models
from django.conf import settings
from apps.courses.models import Course


class Thread(models.Model):
    """Discussion thread in a course forum."""
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='threads')
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='threads')
    title = models.CharField(max_length=300)
    content = models.TextField()
    is_pinned = models.BooleanField(default=False)
    is_locked = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'forum_threads'
        ordering = ['-is_pinned', '-created_at']

    def __str__(self):
        return self.title

    @property
    def reply_count(self):
        return self.posts.count()

    @property
    def like_count(self):
        return self.likes.filter(content_type='thread').count()


class Post(models.Model):
    """Reply post within a thread."""
    thread = models.ForeignKey(Thread, on_delete=models.CASCADE, related_name='posts')
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='forum_posts')
    content = models.TextField()
    parent = models.ForeignKey('self', null=True, blank=True, on_delete=models.CASCADE, related_name='replies')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'forum_posts'
        ordering = ['created_at']

    def __str__(self):
        return f"Reply by {self.author.username} on {self.thread.title[:30]}"

    @property
    def like_count(self):
        return self.likes.filter(content_type='post').count()


class Like(models.Model):
    """Like/upvote on a thread or post."""
    CONTENT_TYPES = [
        ('thread', 'Thread'),
        ('post', 'Post'),
    ]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='forum_likes')
    content_type = models.CharField(max_length=10, choices=CONTENT_TYPES)
    thread = models.ForeignKey(Thread, null=True, blank=True, on_delete=models.CASCADE, related_name='likes')
    post = models.ForeignKey(Post, null=True, blank=True, on_delete=models.CASCADE, related_name='likes')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'forum_likes'
        unique_together = ['user', 'content_type', 'thread', 'post']

    def __str__(self):
        return f"{self.user.username} liked {self.content_type}"
