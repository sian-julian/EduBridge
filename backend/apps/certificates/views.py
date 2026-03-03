from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.http import FileResponse
from django.core.files.base import ContentFile

from .models import Certificate
from .serializers import CertificateSerializer, CertificateVerifySerializer
from .pdf_generator import generate_certificate_pdf
from apps.courses.models import Course


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def check_eligibility(request, course_slug):
    """Check if the student is eligible for a certificate."""
    course = get_object_or_404(Course, slug=course_slug)
    eligible, message = Certificate.check_eligibility(request.user, course)

    # Check if certificate already exists
    existing = Certificate.objects.filter(student=request.user, course=course).first()

    return Response({
        'eligible': eligible,
        'message': message,
        'has_certificate': existing is not None,
        'certificate': CertificateSerializer(existing).data if existing else None,
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def generate_certificate(request, course_slug):
    """Generate a certificate for the authenticated student."""
    course = get_object_or_404(Course, slug=course_slug)

    # Check if already issued
    existing = Certificate.objects.filter(student=request.user, course=course).first()
    if existing:
        return Response({
            'message': 'Certificate already issued.',
            'certificate': CertificateSerializer(existing).data,
        })

    # Check eligibility
    eligible, message = Certificate.check_eligibility(request.user, course)
    if not eligible:
        return Response({'error': message}, status=status.HTTP_400_BAD_REQUEST)

    # Create certificate record
    cert = Certificate.objects.create(
        student=request.user,
        course=course,
        student_name=f"{request.user.first_name} {request.user.last_name}".strip() or request.user.username,
        course_title=course.title,
        instructor_name=f"{course.instructor.first_name} {course.instructor.last_name}".strip(),
    )

    # Generate PDF
    pdf_buffer = generate_certificate_pdf(cert)
    filename = f"certificate_{cert.certificate_id}.pdf"
    cert.pdf_file.save(filename, ContentFile(pdf_buffer.read()), save=True)

    return Response({
        'message': 'Certificate generated successfully!',
        'certificate': CertificateSerializer(cert).data,
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def download_certificate(request, certificate_id):
    """Download the certificate PDF."""
    cert = get_object_or_404(Certificate, certificate_id=certificate_id, student=request.user)

    if not cert.pdf_file:
        # Regenerate if file missing
        pdf_buffer = generate_certificate_pdf(cert)
        filename = f"certificate_{cert.certificate_id}.pdf"
        cert.pdf_file.save(filename, ContentFile(pdf_buffer.read()), save=True)

    return FileResponse(
        cert.pdf_file.open('rb'),
        content_type='application/pdf',
        as_attachment=True,
        filename=f"EduBridge_Certificate_{cert.course_title.replace(' ', '_')}.pdf",
    )


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def verify_certificate(request, certificate_id):
    """Public endpoint: verify that a certificate is authentic."""
    cert = Certificate.objects.filter(certificate_id=certificate_id).first()
    if not cert:
        return Response({
            'valid': False,
            'message': 'Certificate not found. It may be invalid.',
        }, status=status.HTTP_404_NOT_FOUND)

    return Response({
        'valid': True,
        'message': 'This is a valid EduBridge certificate.',
        'certificate': CertificateVerifySerializer(cert).data,
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def my_certificates(request):
    """List all certificates for the authenticated student."""
    certs = Certificate.objects.filter(student=request.user)
    return Response(CertificateSerializer(certs, many=True).data)
