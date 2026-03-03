from django.db import models
from django.conf import settings


class SystemLog(models.Model):
    """System activity log for audit trail."""
    LOG_LEVELS = [
        ('info', 'Info'),
        ('warning', 'Warning'),
        ('error', 'Error'),
        ('action', 'Action'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True,
        on_delete=models.SET_NULL, related_name='system_logs'
    )
    level = models.CharField(max_length=10, choices=LOG_LEVELS, default='info')
    category = models.CharField(max_length=50, help_text='e.g. user, course, quiz, system')
    message = models.TextField()
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'system_logs'
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.level}] {self.category}: {self.message[:60]}"

    @staticmethod
    def log(level, category, message, user=None, ip=None, metadata=None):
        return SystemLog.objects.create(
            level=level, category=category, message=message,
            user=user, ip_address=ip, metadata=metadata or {},
        )
