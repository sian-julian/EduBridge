from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from .models import Thread, Post, Like
from .serializers import ThreadListSerializer, ThreadDetailSerializer, PostSerializer
from apps.courses.models import Course


# =====================================================
#  THREADS
# =====================================================
class CourseThreadListView(generics.ListCreateAPIView):
    """List threads for a course or create a new one."""
    serializer_class = ThreadListSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        course = get_object_or_404(Course, slug=self.kwargs['course_slug'])
        qs = Thread.objects.filter(course=course)
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(title__icontains=search)
        return qs

    def perform_create(self, serializer):
        course = get_object_or_404(Course, slug=self.kwargs['course_slug'])
        serializer.save(author=self.request.user, course=course)


class ThreadDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Get, update, or delete a thread."""
    serializer_class = ThreadDetailSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        return Thread.objects.filter(course__slug=self.kwargs['course_slug'])

    def perform_update(self, serializer):
        thread = self.get_object()
        if thread.author != self.request.user and self.request.user.role not in ['admin', 'faculty']:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('You can only edit your own threads.')
        serializer.save()

    def perform_destroy(self, instance):
        if instance.author != self.request.user and self.request.user.role not in ['admin', 'faculty']:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('You can only delete your own threads.')
        instance.delete()


# =====================================================
#  POSTS (Replies)
# =====================================================
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def create_post(request, course_slug, thread_id):
    """Create a reply in a thread."""
    thread = get_object_or_404(Thread, pk=thread_id, course__slug=course_slug)

    if thread.is_locked:
        return Response({'error': 'This thread is locked.'}, status=status.HTTP_403_FORBIDDEN)

    content = request.data.get('content', '').strip()
    parent_id = request.data.get('parent')
    if not content:
        return Response({'error': 'Content is required.'}, status=status.HTTP_400_BAD_REQUEST)

    parent = None
    if parent_id:
        parent = get_object_or_404(Post, pk=parent_id, thread=thread)

    post = Post.objects.create(
        thread=thread, author=request.user, content=content, parent=parent
    )
    return Response(PostSerializer(post, context={'request': request}).data, status=status.HTTP_201_CREATED)


@api_view(['PUT', 'DELETE'])
@permission_classes([permissions.IsAuthenticated])
def update_delete_post(request, course_slug, thread_id, post_id):
    """Update or delete a post."""
    post = get_object_or_404(Post, pk=post_id, thread_id=thread_id, thread__course__slug=course_slug)

    if post.author != request.user and request.user.role not in ['admin', 'faculty']:
        return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'DELETE':
        post.delete()
        return Response({'message': 'Post deleted.'})

    content = request.data.get('content', '').strip()
    if not content:
        return Response({'error': 'Content is required.'}, status=status.HTTP_400_BAD_REQUEST)
    post.content = content
    post.save()
    return Response(PostSerializer(post, context={'request': request}).data)


# =====================================================
#  LIKES
# =====================================================
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def toggle_like(request, course_slug):
    """Toggle like on a thread or post."""
    content_type = request.data.get('content_type')  # 'thread' or 'post'
    object_id = request.data.get('object_id')

    if content_type not in ['thread', 'post'] or not object_id:
        return Response({'error': 'Invalid parameters.'}, status=status.HTTP_400_BAD_REQUEST)

    if content_type == 'thread':
        obj = get_object_or_404(Thread, pk=object_id, course__slug=course_slug)
        existing = Like.objects.filter(user=request.user, content_type='thread', thread=obj)
    else:
        obj = get_object_or_404(Post, pk=object_id, thread__course__slug=course_slug)
        existing = Like.objects.filter(user=request.user, content_type='post', post=obj)

    if existing.exists():
        existing.delete()
        return Response({'liked': False, 'message': 'Like removed.'})

    if content_type == 'thread':
        Like.objects.create(user=request.user, content_type='thread', thread=obj)
    else:
        Like.objects.create(user=request.user, content_type='post', post=obj)

    return Response({'liked': True, 'message': 'Liked!'}, status=status.HTTP_201_CREATED)


# =====================================================
#  MODERATION  (admin / faculty)
# =====================================================
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def moderate_thread(request, course_slug, thread_id):
    """Pin, unpin, lock, or unlock a thread."""
    if request.user.role not in ['admin', 'faculty']:
        return Response({'error': 'Moderators only.'}, status=status.HTTP_403_FORBIDDEN)

    thread = get_object_or_404(Thread, pk=thread_id, course__slug=course_slug)
    action = request.data.get('action')

    if action == 'pin':
        thread.is_pinned = True
    elif action == 'unpin':
        thread.is_pinned = False
    elif action == 'lock':
        thread.is_locked = True
    elif action == 'unlock':
        thread.is_locked = False
    else:
        return Response({'error': 'Invalid action. Use: pin, unpin, lock, unlock.'}, status=status.HTTP_400_BAD_REQUEST)

    thread.save()
    return Response({
        'message': f'Thread {action}ed.',
        'is_pinned': thread.is_pinned,
        'is_locked': thread.is_locked,
    })
