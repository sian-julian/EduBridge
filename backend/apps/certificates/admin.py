from django.contrib import admin
from .models import Certificate


@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    list_display = ['certificate_id', 'student_name', 'course_title', 'issued_at']
    list_filter = ['issued_at']
    search_fields = ['student_name', 'course_title', 'certificate_id']
    readonly_fields = ['certificate_id', 'issued_at']
