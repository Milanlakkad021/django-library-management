from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from library1.models import Borrowrecord


class Command(BaseCommand):
    help = "List books borrowed more than 14 days ago and not yet returned"

    def handle(self, *args, **options):
        cutoff = timezone.now().date() - timedelta(days=14)

        overdue = Borrowrecord.objects.select_related("book", "member").filter(
            returndate__isnull=True,
            borrowdate__lt=cutoff,
        )

        if not overdue:
            self.stdout.write("No overdue books.")
            return

        for record in overdue:
            self.stdout.write(
                f"{record.book.title} - {record.member.name} - borrowed on {record.borrowdate}"
            )