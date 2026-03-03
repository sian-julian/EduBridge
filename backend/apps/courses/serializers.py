from rest_framework import serializers
from django.utils.text import slugify
from .models import Category, Course, Lesson, Enrollment, LessonProgress


# ---------- CATEGORY ----------
class CategorySerializer(serializers.ModelSerializer):
    course_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'icon', 'course_count']
        read_only_fields = ['slug']

    def get_course_count(self, obj):
        return obj.courses.filter(is_published=True).count()

    def create(self, validated_data):
        validated_data['slug'] = slugify(validated_data['name'])
        return super().create(validated_data)


# ---------- LESSON ----------
class LessonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = ['id', 'title', 'content', 'video_url', 'order', 'duration_minutes', 'created_at']


class LessonCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = ['id', 'title', 'content', 'video_url', 'order', 'duration_minutes']

    def validate_order(self, value):
        if value < 1:
            raise serializers.ValidationError("Order must be at least 1.")
        return value


# ---------- COURSE LIST (lightweight) ----------
class CourseListSerializer(serializers.ModelSerializer):
    instructor_name = serializers.SerializerMethodField()
    category_name = serializers.SerializerMethodField()
    total_lessons = serializers.IntegerField(read_only=True)
    enrolled_count = serializers.IntegerField(read_only=True)
    is_enrolled = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            'id', 'title', 'slug', 'short_description', 'thumbnail',
            'level', 'duration_hours', 'price', 'is_featured',
            'instructor_name', 'category_name',
            'total_lessons', 'enrolled_count', 'is_enrolled',
            'created_at',
        ]

    def get_instructor_name(self, obj):
        return f"{obj.instructor.first_name} {obj.instructor.last_name}"

    def get_category_name(self, obj):
        return obj.category.name if obj.category else None

    def get_is_enrolled(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated and request.user.role == 'student':
            return Enrollment.objects.filter(student=request.user, course=obj).exists()
        return False


# ---------- COURSE DETAIL (full) ----------
class CourseDetailSerializer(serializers.ModelSerializer):
    instructor_name = serializers.SerializerMethodField()
    instructor_bio = serializers.SerializerMethodField()
    category_name = serializers.SerializerMethodField()
    category = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), required=False, allow_null=True
    )
    lessons = LessonSerializer(many=True, read_only=True)
    total_lessons = serializers.IntegerField(read_only=True)
    enrolled_count = serializers.IntegerField(read_only=True)
    is_enrolled = serializers.SerializerMethodField()
    progress_percent = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            'id', 'title', 'slug', 'description', 'short_description',
            'thumbnail', 'level', 'duration_hours', 'price',
            'is_published', 'is_featured',
            'instructor', 'instructor_name', 'instructor_bio',
            'category', 'category_name',
            'lessons', 'total_lessons', 'enrolled_count',
            'is_enrolled', 'progress_percent',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['slug', 'instructor', 'created_at', 'updated_at']

    def get_instructor_name(self, obj):
        return f"{obj.instructor.first_name} {obj.instructor.last_name}"

    def get_instructor_bio(self, obj):
        return obj.instructor.bio or ''

    def get_category_name(self, obj):
        return obj.category.name if obj.category else None

    def get_is_enrolled(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated and request.user.role == 'student':
            return Enrollment.objects.filter(student=request.user, course=obj).exists()
        return False

    def get_progress_percent(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated and request.user.role == 'student':
            enrollment = Enrollment.objects.filter(student=request.user, course=obj).first()
            if enrollment:
                return enrollment.progress_percent
        return None

    def create(self, validated_data):
        validated_data['slug'] = slugify(validated_data['title'])
        # Ensure unique slug
        base_slug = validated_data['slug']
        counter = 1
        while Course.objects.filter(slug=validated_data['slug']).exists():
            validated_data['slug'] = f"{base_slug}-{counter}"
            counter += 1
        return super().create(validated_data)

    def update(self, instance, validated_data):
        if 'title' in validated_data and validated_data['title'] != instance.title:
            validated_data['slug'] = slugify(validated_data['title'])
            base_slug = validated_data['slug']
            counter = 1
            while Course.objects.filter(slug=validated_data['slug']).exclude(pk=instance.pk).exists():
                validated_data['slug'] = f"{base_slug}-{counter}"
                counter += 1
        return super().update(instance, validated_data)


# ---------- ENROLLMENT ----------
class EnrollmentSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source='course.title', read_only=True)
    course_slug = serializers.CharField(source='course.slug', read_only=True)
    course_thumbnail = serializers.ImageField(source='course.thumbnail', read_only=True)
    instructor_name = serializers.SerializerMethodField()
    progress_percent = serializers.IntegerField(read_only=True)

    class Meta:
        model = Enrollment
        fields = [
            'id', 'course', 'course_title', 'course_slug', 'course_thumbnail',
            'instructor_name', 'enrolled_at', 'completed', 'completed_at',
            'progress_percent',
        ]
        read_only_fields = ['enrolled_at', 'completed', 'completed_at']

    def get_instructor_name(self, obj):
        return f"{obj.course.instructor.first_name} {obj.course.instructor.last_name}"


# ---------- LESSON PROGRESS ----------
class LessonProgressSerializer(serializers.ModelSerializer):
    lesson_title = serializers.CharField(source='lesson.title', read_only=True)
    lesson_order = serializers.IntegerField(source='lesson.order', read_only=True)

    class Meta:
        model = LessonProgress
        fields = ['id', 'lesson', 'lesson_title', 'lesson_order', 'completed', 'completed_at']
        read_only_fields = ['completed_at']
