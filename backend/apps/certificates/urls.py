from django.urls import path
from . import views

urlpatterns = [
    path('check/<slug:course_slug>/', views.check_eligibility, name='check-eligibility'),
    path('generate/<slug:course_slug>/', views.generate_certificate, name='generate-certificate'),
    path('download/<uuid:certificate_id>/', views.download_certificate, name='download-certificate'),
    path('verify/<uuid:certificate_id>/', views.verify_certificate, name='verify-certificate'),
    path('my/', views.my_certificates, name='my-certificates'),
]
