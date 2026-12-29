
from pathlib import Path
from django.conf import settings
from django.core.files import File
from library1.models import Book

for book in Book.objects.all():

    if not book.cover:
        continue

    local_path = Path(settings.MEDIA_ROOT) / book.cover.name

    if not local_path.is_file():
        print(f"Skipped: {book.title}")
        continue

    try:
        if book.cover.storage.exists(book.cover.name):
            print(f"Already available: {book.title}")
            continue

        with open(local_path, "rb") as image:

            book.cover.save(
                local_path.name,
                File(image),
                save=True
            )

        print(f"Uploaded: {book.title}")

    except Exception as error:
        print(f"Failed: {book.title} - {error}")

print("Migration process finished.")
