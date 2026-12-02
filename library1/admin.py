from django.contrib import admin

from library1.models import Book, Member, Borrowrecord

class BookAdmin(admin.ModelAdmin):
    list_display = ("title", "author", "isbn", "published_date")
    search_fields = ("title", "author", "isbn")
    list_filter = ("published_date",)

admin.site.register(Book, BookAdmin)
admin.site.register(Member)
admin.site.register(Borrowrecord)

