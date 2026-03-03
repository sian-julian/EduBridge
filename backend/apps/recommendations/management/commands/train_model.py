"""Management command to train the recommendation model."""
from django.core.management.base import BaseCommand
from apps.recommendations.engine import train_model


class Command(BaseCommand):
    help = 'Train the AI recommendation model using user interaction data'

    def handle(self, *args, **options):
        self.stdout.write('Starting model training...')
        model = train_model()
        if model:
            self.stdout.write(self.style.SUCCESS('Model trained and saved successfully!'))
        else:
            self.stdout.write(self.style.WARNING(
                'Not enough data to train model. Need at least 5 user interactions.'
            ))
