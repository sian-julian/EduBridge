from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Count, Q, Avg
from django.db.models.functions import TruncDate, TruncMonth
from django.utils import timezone
from datetime import timedelta
from django.contrib.auth import get_user_model

from apps.courses.models import Course, Enrollment, Category
from apps.quizzes.models import QuizAttempt
from apps.certificates.models import Certificate
from apps.recommendations.models import UserInteraction, CourseRating
from .models import SystemLog

User = get_user_model()


def is_admin(user):
    return user.is_authenticated and user.role == 'admin'


# =====================================================
#  ANALYTICS
# =====================================================
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def platform_overview(request):
    """Get platform-wide analytics overview."""
    if not is_admin(request.user):
        return Response({'error': 'Admin only.'}, status=status.HTTP_403_FORBIDDEN)

    now = timezone.now()
    last_30 = now - timedelta(days=30)
    last_7 = now - timedelta(days=7)

    total_users = User.objects.count()
    new_users_30d = User.objects.filter(date_joined__gte=last_30).count()
    new_users_7d = User.objects.filter(date_joined__gte=last_7).count()

    total_courses = Course.objects.count()
    published_courses = Course.objects.filter(is_published=True).count()

    total_enrollments = Enrollment.objects.count()
    new_enrollments_30d = Enrollment.objects.filter(enrolled_at__gte=last_30).count()

    total_certificates = Certificate.objects.count()
    total_quiz_attempts = QuizAttempt.objects.count()
    quiz_pass_rate = QuizAttempt.objects.filter(passed=True).count()

    # User role breakdown
    role_breakdown = dict(
        User.objects.values_list('role').annotate(count=Count('id')).values_list('role', 'count')
    )

    # Category enrollment stats
    category_stats = list(
        Category.objects.annotate(
            course_count=Count('courses'),
            enrollment_count=Count('courses__enrollments'),
        ).values('id', 'name', 'course_count', 'enrollment_count').order_by('-enrollment_count')
    )

    return Response({
        'users': {
            'total': total_users,
            'new_30d': new_users_30d,
            'new_7d': new_users_7d,
            'roles': role_breakdown,
        },
        'courses': {
            'total': total_courses,
            'published': published_courses,
            'unpublished': total_courses - published_courses,
        },
        'enrollments': {
            'total': total_enrollments,
            'new_30d': new_enrollments_30d,
        },
        'certificates': total_certificates,
        'quizzes': {
            'total_attempts': total_quiz_attempts,
            'pass_rate': round(quiz_pass_rate / total_quiz_attempts * 100) if total_quiz_attempts else 0,
        },
        'categories': category_stats,
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def enrollment_trends(request):
    """Get enrollment trends over the past 30 days."""
    if not is_admin(request.user):
        return Response({'error': 'Admin only.'}, status=status.HTTP_403_FORBIDDEN)

    last_30 = timezone.now() - timedelta(days=30)
    trends = list(
        Enrollment.objects.filter(enrolled_at__gte=last_30)
        .annotate(date=TruncDate('enrolled_at'))
        .values('date')
        .annotate(count=Count('id'))
        .order_by('date')
    )

    # Format dates
    for t in trends:
        t['date'] = t['date'].isoformat()

    return Response({'trends': trends})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_growth(request):
    """Get user growth trend by month."""
    if not is_admin(request.user):
        return Response({'error': 'Admin only.'}, status=status.HTTP_403_FORBIDDEN)

    growth = list(
        User.objects.annotate(month=TruncMonth('date_joined'))
        .values('month')
        .annotate(count=Count('id'))
        .order_by('month')
    )

    for g in growth:
        g['month'] = g['month'].isoformat()

    return Response({'growth': growth})


# =====================================================
#  USER MANAGEMENT
# =====================================================
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def list_users(request):
    """List all users with filtering."""
    if not is_admin(request.user):
        return Response({'error': 'Admin only.'}, status=status.HTTP_403_FORBIDDEN)

    users = User.objects.all().order_by('-date_joined')

    # Filters
    role = request.query_params.get('role')
    if role:
        users = users.filter(role=role)

    search = request.query_params.get('search')
    if search:
        users = users.filter(
            Q(username__icontains=search) |
            Q(first_name__icontains=search) |
            Q(last_name__icontains=search) |
            Q(email__icontains=search)
        )

    active = request.query_params.get('active')
    if active is not None:
        users = users.filter(is_active=active.lower() == 'true')

    data = []
    for u in users[:100]:
        data.append({
            'id': u.id,
            'username': u.username,
            'email': u.email,
            'first_name': u.first_name,
            'last_name': u.last_name,
            'role': u.role,
            'is_active': u.is_active,
            'date_joined': u.date_joined.isoformat(),
            'last_login': u.last_login.isoformat() if u.last_login else None,
            'enrollment_count': Enrollment.objects.filter(student=u).count() if u.role == 'student' else None,
            'course_count': Course.objects.filter(instructor=u).count() if u.role == 'faculty' else None,
        })

    return Response({'users': data, 'total': users.count()})


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def update_user(request, user_id):
    """Update user role or active status."""
    if not is_admin(request.user):
        return Response({'error': 'Admin only.'}, status=status.HTTP_403_FORBIDDEN)

    target = get_object_or_404(User, id=user_id)

    if target.id == request.user.id:
        return Response({'error': 'Cannot modify your own account.'}, status=status.HTTP_400_BAD_REQUEST)

    role = request.data.get('role')
    is_active = request.data.get('is_active')

    changes = []
    if role and role in ['student', 'faculty', 'admin']:
        old_role = target.role
        target.role = role
        changes.append(f'Role: {old_role} → {role}')

    if is_active is not None:
        target.is_active = bool(is_active)
        changes.append(f'Active: {is_active}')

    target.save()

    SystemLog.log(
        'action', 'user',
        f'Admin {request.user.username} updated user {target.username}: {", ".join(changes)}',
        user=request.user,
    )

    return Response({
        'message': f'User {target.username} updated.',
        'changes': changes,
    })


# =====================================================
#  COURSE MANAGEMENT
# =====================================================
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def list_courses_admin(request):
    """List all courses for admin management."""
    if not is_admin(request.user):
        return Response({'error': 'Admin only.'}, status=status.HTTP_403_FORBIDDEN)

    courses = Course.objects.select_related('instructor', 'category').all().order_by('-created_at')

    search = request.query_params.get('search')
    if search:
        courses = courses.filter(Q(title__icontains=search) | Q(instructor__username__icontains=search))

    published = request.query_params.get('published')
    if published is not None:
        courses = courses.filter(is_published=published.lower() == 'true')

    data = []
    for c in courses[:100]:
        avg_rating = CourseRating.objects.filter(course=c).aggregate(avg=Avg('rating'))['avg']
        data.append({
            'id': c.id,
            'title': c.title,
            'slug': c.slug,
            'category': c.category.name if c.category else 'Uncategorized',
            'instructor': f"{c.instructor.first_name} {c.instructor.last_name}".strip() or c.instructor.username,
            'level': c.level,
            'is_published': c.is_published,
            'enrollment_count': c.enrollments.count(),
            'lesson_count': c.lessons.count(),
            'average_rating': round(avg_rating, 1) if avg_rating else None,
            'created_at': c.created_at.isoformat(),
        })

    return Response({'courses': data, 'total': courses.count()})


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def manage_course(request, course_id):
    """Publish, unpublish, or delete a course."""
    if not is_admin(request.user):
        return Response({'error': 'Admin only.'}, status=status.HTTP_403_FORBIDDEN)

    course = get_object_or_404(Course, id=course_id)
    action = request.data.get('action')

    if action == 'publish':
        course.is_published = True
        course.save()
        msg = f'Course "{course.title}" published.'
    elif action == 'unpublish':
        course.is_published = False
        course.save()
        msg = f'Course "{course.title}" unpublished.'
    elif action == 'delete':
        title = course.title
        course.delete()
        msg = f'Course "{title}" deleted.'
    else:
        return Response({'error': 'Invalid action. Use: publish, unpublish, delete.'}, status=status.HTTP_400_BAD_REQUEST)

    SystemLog.log('action', 'course', msg, user=request.user)
    return Response({'message': msg})


# =====================================================
#  SYSTEM LOGS
# =====================================================
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_system_logs(request):
    """Get system activity logs."""
    if not is_admin(request.user):
        return Response({'error': 'Admin only.'}, status=status.HTTP_403_FORBIDDEN)

    logs = SystemLog.objects.select_related('user').all()

    level = request.query_params.get('level')
    if level:
        logs = logs.filter(level=level)

    category = request.query_params.get('category')
    if category:
        logs = logs.filter(category=category)

    data = []
    for log in logs[:200]:
        data.append({
            'id': log.id,
            'level': log.level,
            'category': log.category,
            'message': log.message,
            'user': log.user.username if log.user else None,
            'ip_address': log.ip_address,
            'metadata': log.metadata,
            'created_at': log.created_at.isoformat(),
        })

    return Response({'logs': data, 'total': logs.count()})
