from django.test import TestCase
from django.db import IntegrityError, transaction
from django.contrib.auth.models import User

from rest_framework.test import APITestCase
from rest_framework.authtoken.models import Token
from rest_framework import status

from .models import Book

class BookModelTest(TestCase):

    def test_create_book(self):
        book = Book.objects.create(
            title="Toking",
            author="Milan",
            published_date="2027-10-23",
            isbn="9990000000008"
        )
        self.assertEqual(book.title, "Wrong Title")
        self.assertEqual(str(book), "Toking")

    def test_duplicate_isbn_rejected(self):
        Book.objects.create(
            title="Toking",
            author="Milan",
            published_date="2027-10-23",
            isbn="9990000000007"
        )

        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                Book.objects.create(
                    title="Python Basics",
                    author="Milan",
                    published_date="2027-10-23",
                    isbn="9990000000007"
                )

class BookAPITest(APITestCase):
    def setUp(self):
            self.user = User.objects.create_user(
                username="milan",
                password="testpass123"
            )
            self.token = Token.objects.create(user=self.user)
            self.url = "/api/books/"
    
            self.book_data = {
                "title": "Toking",
                "author": "Milan",
                "published_date": "2025-10-23",
                "isbn": "9990000000007"
            }
    
    def test_list_books_without_login(self):
            response = self.client.get(self.url)
    
            self.assertEqual(
                response.status_code,
                status.HTTP_200_OK
            )
    
    def test_create_book_without_token(self):
            response = self.client.post(
                self.url,
                self.book_data,
                format="json"
            )
    
            self.assertIn(response.status_code, [401, 403])
    
    def test_create_book_with_token(self):
            self.client.credentials(
                HTTP_AUTHORIZATION="Token " + self.token.key
            )
    
            response = self.client.post(
                self.url,
                self.book_data,
                format="json"
            )
    
            self.assertEqual(
                response.status_code,
                status.HTTP_201_CREATED
            )
            self.assertEqual(Book.objects.count(), 1)
    
    def test_future_date_rejected(self):
            self.client.credentials(
                HTTP_AUTHORIZATION="Token " + self.token.key
            )
    
            future_book_data = {
                **self.book_data,
                "isbn": "9990000000008",
                "published_date": "2027-10-23"
            }
    
            response = self.client.post(
                self.url,
                future_book_data,
                format="json"
            )
    
            self.assertEqual(
                response.status_code,
                status.HTTP_400_BAD_REQUEST
            )
                