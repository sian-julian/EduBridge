from rest_framework import serializers
from .models import Certificate


class CertificateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Certificate
        fields = [
            'id', 'certificate_id', 'student', 'course',
            'student_name', 'course_title', 'instructor_name',
            'issued_at',
        ]
        read_only_fields = fields


class CertificateVerifySerializer(serializers.ModelSerializer):
    """Public-facing certificate data for verification."""
    class Meta:
        model = Certificate
        fields = [
            'certificate_id', 'student_name', 'course_title',
            'instructor_name', 'issued_at',
        ]
