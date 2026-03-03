from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone

from .models import Category, Course, Lesson, Enrollment, LessonProgress
from .serializers import (
    CategorySerializer,
    CourseListSerializer,
    CourseDetailSerializer,
    LessonCreateSerializer,
    LessonSerializer,
    EnrollmentSerializer,
    LessonProgressSerializer,
)
from apps.accounts.permissions import IsFaculty, IsFacultyOrAdmin


# =====================================================
#  CATEGORIES
# =====================================================
class CategoryListView(generics.ListCreateAPIView):
    """GET: list all categories (public). POST: create category (admin/faculty)."""
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsFacultyOrAdmin()]


# =====================================================
#  COURSES — PUBLIC
# =====================================================
class CourseListView(generics.ListAPIView):
    """Public course listing with optional filters."""
    serializer_class = CourseListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = Course.objects.filter(is_published=True).select_related('instructor', 'category')

        # Filter by category
        category = self.request.query_params.get('category')
        if category:
            qs = qs.filter(category__slug=category)

        # Filter by level
        level = self.request.query_params.get('level')
        if level:
            qs = qs.filter(level=level)

        # Search by title
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(title__icontains=search)

        # Featured only
        featured = self.request.query_params.get('featured')
        if featured == 'true':
            qs = qs.filter(is_featured=True)

        return qs


class CourseDetailView(generics.RetrieveAPIView):
    """Public: get full course detail by slug."""
    serializer_class = CourseDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'
    queryset = Course.objects.select_related('instructor', 'category').prefetch_related('lessons')


# =====================================================
#  COURSES — INSTRUCTOR (CRUD)
# =====================================================
class InstructorCourseListView(generics.ListCreateAPIView):
    """Faculty: list own courses and create new courses."""
    permission_classes = [permissions.IsAuthenticated, IsFaculty]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return CourseDetailSerializer
        return CourseListSerializer

    def get_queryset(self):
        return Course.objects.filter(instructor=self.request.user).select_related('category')

    def perform_create(self, serializer):
        serializer.save(instructor=self.request.user)


class InstructorCourseDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Faculty: update/delete own courses."""
    serializer_class = CourseDetailSerializer
    permission_classes = [permissions.IsAuthenticated, IsFaculty]
    lookup_field = 'slug'

    def get_queryset(self):
        return Course.objects.filter(instructor=self.request.user)


# =====================================================
#  LESSONS — INSTRUCTOR
# =====================================================
class LessonCreateView(generics.ListCreateAPIView):
    """Faculty: list lessons of a course and add new lessons."""
    permission_classes = [permissions.IsAuthenticated, IsFaculty]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return LessonCreateSerializer
        return LessonSerializer

    def get_queryset(self):
        course = get_object_or_404(
            Course, slug=self.kwargs['course_slug'], instructor=self.request.user
        )
        return Lesson.objects.filter(course=course)

    def perform_create(self, serializer):
        course = get_object_or_404(
            Course, slug=self.kwargs['course_slug'], instructor=self.request.user
        )
        serializer.save(course=course)


class LessonDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Faculty: edit/delete a lesson."""
    serializer_class = LessonCreateSerializer
    permission_classes = [permissions.IsAuthenticated, IsFaculty]

    def get_queryset(self):
        course = get_object_or_404(
            Course, slug=self.kwargs['course_slug'], instructor=self.request.user
        )
        return Lesson.objects.filter(course=course)


# =====================================================
#  ENROLLMENT
# =====================================================
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def enroll_in_course(request, slug):
    """Student: enroll in a course."""
    if request.user.role != 'student':
        return Response(
            {'error': 'Only students can enroll in courses.'},
            status=status.HTTP_403_FORBIDDEN,
        )
    course = get_object_or_404(Course, slug=slug, is_published=True)

    if Enrollment.objects.filter(student=request.user, course=course).exists():
        return Response({'error': 'Already enrolled.'}, status=status.HTTP_400_BAD_REQUEST)

    enrollment = Enrollment.objects.create(student=request.user, course=course)

    # Auto-create LessonProgress entries for all lessons
    lessons = course.lessons.all()
    LessonProgress.objects.bulk_create([
        LessonProgress(enrollment=enrollment, lesson=lesson) for lesson in lessons
    ])

    return Response(
        {
            'message': f'Successfully enrolled in "{course.title}"!',
            'enrollment': EnrollmentSerializer(enrollment).data,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def unenroll_from_course(request, slug):
    """Student: unenroll from a course."""
    course = get_object_or_404(Course, slug=slug)
    enrollment = Enrollment.objects.filter(student=request.user, course=course).first()

    if not enrollment:
        return Response({'error': 'Not enrolled.'}, status=status.HTTP_400_BAD_REQUEST)

    enrollment.delete()
    return Response({'message': 'Successfully unenrolled.'}, status=status.HTTP_200_OK)


class MyEnrollmentsView(generics.ListAPIView):
    """Student: list all enrolled courses."""
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Enrollment.objects.filter(
            student=self.request.user
        ).select_related('course', 'course__instructor')


# =====================================================
#  PROGRESS TRACKING
# =====================================================
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_lesson_complete(request, slug, lesson_id):
    """Student: mark a lesson as completed."""
    course = get_object_or_404(Course, slug=slug)
    enrollment = Enrollment.objects.filter(student=request.user, course=course).first()

    if not enrollment:
        return Response({'error': 'Not enrolled in this course.'}, status=status.HTTP_403_FORBIDDEN)

    lesson = get_object_or_404(Lesson, pk=lesson_id, course=course)

    progress, created = LessonProgress.objects.get_or_create(
        enrollment=enrollment, lesson=lesson,
    )
    progress.completed = True
    progress.completed_at = timezone.now()
    progress.save()

    # Check if all lessons are completed
    total = course.total_lessons
    completed_count = LessonProgress.objects.filter(enrollment=enrollment, completed=True).count()
    if total > 0 and completed_count >= total:
        enrollment.completed = True
        enrollment.completed_at = timezone.now()
        enrollment.save()

    return Response({
        'message': f'Lesson "{lesson.title}" marked as complete.',
        'progress_percent': enrollment.progress_percent,
        'course_completed': enrollment.completed,
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def course_progress(request, slug):
    """Student: get progress for a specific course."""
    course = get_object_or_404(Course, slug=slug)
    enrollment = Enrollment.objects.filter(student=request.user, course=course).first()

    if not enrollment:
        return Response({'error': 'Not enrolled.'}, status=status.HTTP_403_FORBIDDEN)

    lesson_progress = LessonProgress.objects.filter(
        enrollment=enrollment
    ).select_related('lesson')

    return Response({
        'enrollment': EnrollmentSerializer(enrollment).data,
        'lessons': LessonProgressSerializer(lesson_progress, many=True).data,
    })
