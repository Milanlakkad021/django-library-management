from django.db import models


class Book(models.Model):
    title = models.CharField(max_length=30)
    author = models.CharField(max_length=30)
    published_date = models.DateField()
    isbn = models.CharField(max_length=13,unique=True)
    cover = models.ImageField(upload_to="covers/", null=True, blank=True)
    def __str__(self):
        return self.title

class Member(models.Model):
    name = models.CharField(max_length=30)
    age = models.IntegerField(null=True, blank=True)
    phone = models.CharField(max_length=10,blank=True)
    email = models.EmailField(blank=True)

    def __str__(self):
        return self.name

class Borrowrecord(models.Model):
    book = models.ForeignKey(Book, on_delete=models.CASCADE)
    member = models.ForeignKey(Member, on_delete=models.CASCADE)
    borrowdate = models.DateField(auto_now_add=True)
    returndate = models.DateField(null=True, blank=True)

    def __str__(self):
        return self.book.title
    