from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db.models import Avg, Count

from .models import UserInteraction, CourseRating
from .engine import get_recommendations, train_model, load_model
from apps.courses.models import Course


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def get_recommended_courses(request):
    """Get personalized or trending course recommendations."""
    user = request.user if request.user.is_authenticated else None
    top_n = int(request.query_params.get('limit', 6))

    result = get_recommendations(user=user, top_n=top_n)

    courses_data = []
    for course, score in result['courses']:
        avg_rating = CourseRating.objects.filter(course=course).aggregate(avg=Avg('rating'))['avg']
        rating_count = CourseRating.objects.filter(course=course).count()
        enrollment_count = course.enrollments.count()

        courses_data.append({
            'id': course.id,
            'title': course.title,
            'slug': course.slug,
            'description': course.description[:150] + '...' if len(course.description) > 150 else course.description,
            'category': course.category.name if course.category else 'Uncategorized',
            'level': course.level,
            'instructor_name': f"{course.instructor.first_name} {course.instructor.last_name}".strip(),
            'enrollment_count': enrollment_count,
            'average_rating': round(avg_rating, 1) if avg_rating else None,
            'rating_count': rating_count,
            'relevance_score': round(score, 2),
            'lesson_count': course.lessons.count(),
        })

    return Response({
        'method': result['method'],
        'label': result['label'],
        'description': result['description'],
        'courses': courses_data,
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def log_interaction(request):
    """Log a user interaction for the recommendation engine."""
    course_id = request.data.get('course_id')
    interaction_type = request.data.get('interaction_type')

    if not course_id or not interaction_type:
        return Response({'error': 'course_id and interaction_type are required.'}, status=status.HTTP_400_BAD_REQUEST)

    valid_types = ['view', 'enroll', 'complete_lesson', 'complete_course', 'quiz_pass', 'quiz_fail']
    if interaction_type not in valid_types:
        return Response({'error': f'Invalid type. Use: {", ".join(valid_types)}'}, status=status.HTTP_400_BAD_REQUEST)

    course = get_object_or_404(Course, id=course_id)
    interaction = UserInteraction.log_interaction(request.user, course, interaction_type)

    return Response({
        'message': 'Interaction logged.',
        'interaction_id': interaction.id,
    }, status=status.HTTP_201_CREATED)


@api_view(['POST', 'GET'])
@permission_classes([permissions.IsAuthenticated])
def rate_course(request, course_slug):
    """Rate a course (1-5 stars)."""
    course = get_object_or_404(Course, slug=course_slug)

    if request.method == 'GET':
        rating = CourseRating.objects.filter(user=request.user, course=course).first()
        avg = CourseRating.objects.filter(course=course).aggregate(
            avg=Avg('rating'), count=Count('id')
        )
        return Response({
            'user_rating': rating.rating if rating else None,
            'average_rating': round(avg['avg'], 1) if avg['avg'] else None,
            'total_ratings': avg['count'],
        })

    rating_value = request.data.get('rating')
    if not rating_value or int(rating_value) not in range(1, 6):
        return Response({'error': 'Rating must be 1-5.'}, status=status.HTTP_400_BAD_REQUEST)

    rating, created = CourseRating.objects.update_or_create(
        user=request.user, course=course,
        defaults={'rating': int(rating_value)},
    )

    # Log interaction
    UserInteraction.log_interaction(request.user, course, 'enroll')

    avg = CourseRating.objects.filter(course=course).aggregate(
        avg=Avg('rating'), count=Count('id')
    )
    return Response({
        'message': 'Rating saved!',
        'user_rating': rating.rating,
        'average_rating': round(avg['avg'], 1) if avg['avg'] else None,
        'total_ratings': avg['count'],
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def retrain_model(request):
    """Retrain the recommendation model (admin only)."""
    if request.user.role != 'admin':
        return Response({'error': 'Admin only.'}, status=status.HTTP_403_FORBIDDEN)

    model = train_model()
    if model:
        return Response({'message': 'Model retrained successfully.'})
    return Response({'message': 'Not enough data to train.'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def trending_courses(request):
    """Get trending courses based on recent enrollments."""
    from django.utils import timezone
    from datetime import timedelta

    recent = timezone.now() - timedelta(days=30)
    courses = Course.objects.filter(is_published=True).annotate(
        recent_enrollments=Count('enrollments', filter=__import__('django.db.models', fromlist=['Q']).Q(
            enrollments__enrolled_at__gte=recent
        )),
        avg_rating=Avg('ratings__rating'),
    ).order_by('-recent_enrollments')[:6]

    data = []
    for course in courses:
        data.append({
            'id': course.id,
            'title': course.title,
            'slug': course.slug,
            'description': course.description[:150],
            'category': course.category.name if course.category else 'Uncategorized',
            'level': course.level,
            'instructor_name': f"{course.instructor.first_name} {course.instructor.last_name}".strip(),
            'enrollment_count': course.enrollments.count(),
            'average_rating': round(course.avg_rating, 1) if course.avg_rating else None,
            'lesson_count': course.lessons.count(),
        })

    return Response({'courses': data})
