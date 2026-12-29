from django.test import TestCase
from django.db import IntegrityError, transaction
from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework.authtoken.models import Token
from rest_framework import status
from django.test import TestCase
from django.urls import reverse
from library1.models import Book, Member, Borrowrecord
from datetime import date
from .models import Book
from django.contrib.auth.models import User, Permission


class BookModelTest(TestCase):

    def test_create_book(self):
        book = Book.objects.create(
            title="Toking",
            author="Milan",
            published_date="2027-10-23",
            isbn="9990000000008"
        )
        self.assertEqual(book.title, "Toking")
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
            permission = Permission.objects.get(
            content_type__app_label="library1",
            codename="add_book"
            )

            self.user.user_permissions.add(permission)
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
                
class BookListViewTest(TestCase):

    def setUp(self):

        for i in range(1, 8):
            Book.objects.create(
                title=f"Python Book {i}",
                author="Test Author",
                published_date=date(2024, 1, 1),
                isbn=f"{i:013d}"
            )

    def test_book_list_page(self):

        response = self.client.get(reverse("book_list"))

        self.assertEqual(response.status_code, 200)

    def test_search_books(self):

        response = self.client.get(
            reverse("book_list"),
            {"search": "Python Book 1"}
        )

        self.assertEqual(
            response.context["paginator"].count, 1
        )

    def test_pagination(self):

        response = self.client.get(reverse("book_list"))

        self.assertEqual(len(response.context["books"]), 5)

        self.assertEqual(
            response.context["paginator"].num_pages, 2
        )

    def test_second_page(self):

        response = self.client.get(
            reverse("book_list"),
            {"page": 2}
        )

        self.assertEqual(len(response.context["books"]), 2)

    def test_dashboard_statistics(self):

        response = self.client.get(reverse("book_list"))

        self.assertEqual(
            response.context["total_books"], 7
        )

    def test_search_no_results(self):

        response = self.client.get(
            reverse("book_list"),
            {"search": "Unknown Book"}
        )

        self.assertEqual(
            response.context["paginator"].count, 0
        )

class BookPermissionTest(TestCase):

    def setUp(self):

        self.normal_user = User.objects.create_user(
            username="testuser",
            password="TestPass123"
        )

        self.admin_user = User.objects.create_superuser(
            username="testadmin",
            password="AdminPass123"
        )

        self.book = Book.objects.create(
            title="Python Programming",
            author="Test Author",
            published_date=date(2024, 1, 1),
            isbn="9781234567897"
        )

    def test_guest_cannot_add_book(self):

        response = self.client.get(reverse("add_book"))

        self.assertEqual(response.status_code, 302)

    def test_normal_user_cannot_add_book(self):

        self.client.force_login(self.normal_user)

        response = self.client.get(reverse("add_book"))

        self.assertEqual(response.status_code, 403)

    def test_admin_can_add_book(self):

        self.client.force_login(self.admin_user)

        response = self.client.get(reverse("add_book"))

        self.assertEqual(response.status_code, 200)

    def test_normal_user_cannot_edit_book(self):

        self.client.force_login(self.normal_user)

        response = self.client.get(
            reverse("edit_book", args=[self.book.pk])
        )

        self.assertEqual(response.status_code, 403)

    def test_admin_can_edit_book(self):

        self.client.force_login(self.admin_user)

        response = self.client.get(
            reverse("edit_book", args=[self.book.pk])
        )

        self.assertEqual(response.status_code, 200)

    def test_normal_user_cannot_view_borrow_records(self):

        self.client.force_login(self.normal_user)

        response = self.client.get(reverse("borrow_list"))

        self.assertEqual(response.status_code, 403)

    def test_admin_can_view_borrow_records(self):

        self.client.force_login(self.admin_user)

        response = self.client.get(reverse("borrow_list"))

        self.assertEqual(response.status_code, 200)


class BookAPIPermissionTest(APITestCase):

    def setUp(self):

        self.normal_user = User.objects.create_user(
            username="apiuser",
            password="TestPass123"
        )

        self.admin_user = User.objects.create_superuser(
            username="apiadmin",
            password="AdminPass123"
        )

        self.book = Book.objects.create(
            title="Python Programming",
            author="Test Author",
            published_date=date(2024, 1, 1),
            isbn="9781234567897"
        )

        self.list_url = "/api/books/"
        self.detail_url = f"/api/books/{self.book.pk}/"

        self.data = {
            "title": "Django Programming",
            "author": "Test Author",
            "published_date": "2024-01-01",
            "isbn": "9781234567898"
        }

    def authenticate(self, user):

        token, created = Token.objects.get_or_create(
            user=user
        )

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Token {token.key}"
        )

    def test_guest_can_read_books(self):

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_guest_cannot_create_book(self):

        response = self.client.post(
            self.list_url, self.data
        )

        self.assertIn(
            response.status_code, [401, 403]
        )

        self.assertEqual(Book.objects.count(), 1)

    def test_normal_user_can_read_books(self):

        self.authenticate(self.normal_user)

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, 200)

    def test_normal_user_cannot_create_book(self):

        self.authenticate(self.normal_user)

        response = self.client.post(
            self.list_url, self.data
        )

        self.assertEqual(response.status_code, 403)
        self.assertEqual(Book.objects.count(), 1)

    def test_normal_user_cannot_update_book(self):

        self.authenticate(self.normal_user)

        response = self.client.put(
            self.detail_url, self.data
        )

        self.assertEqual(response.status_code, 403)

        self.book.refresh_from_db()

        self.assertEqual(
            self.book.title, "Python Programming"
        )

    def test_normal_user_cannot_patch_book(self):

        self.authenticate(self.normal_user)

        response = self.client.patch(
            self.detail_url,
            {"title": "Updated Book"}
        )

        self.assertEqual(response.status_code, 403)

        self.book.refresh_from_db()

        self.assertEqual(
            self.book.title, "Python Programming"
        )

    def test_normal_user_cannot_delete_book(self):

        self.authenticate(self.normal_user)

        response = self.client.delete(self.detail_url)

        self.assertEqual(response.status_code, 403)

        self.assertTrue(
            Book.objects.filter(pk=self.book.pk).exists()
        )

    def test_admin_can_create_book(self):

        self.authenticate(self.admin_user)

        response = self.client.post(
            self.list_url, self.data
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(Book.objects.count(), 2)

    def test_admin_can_read_book(self):

        self.authenticate(self.admin_user)

        response = self.client.get(self.detail_url)

        self.assertEqual(response.status_code, 200)

    def test_admin_can_update_book(self):

        self.authenticate(self.admin_user)

        response = self.client.put(
            self.detail_url, self.data
        )

        self.assertEqual(response.status_code, 200)

        self.book.refresh_from_db()

        self.assertEqual(
            self.book.title, "Django Programming"
        )

    def test_admin_can_patch_book(self):

        self.authenticate(self.admin_user)

        response = self.client.patch(
            self.detail_url,
            {"title": "Updated Python Book"}
        )

        self.assertEqual(response.status_code, 200)

        self.book.refresh_from_db()

        self.assertEqual(
            self.book.title, "Updated Python Book"
        )

    def test_admin_can_delete_book(self):

        self.authenticate(self.admin_user)

        response = self.client.delete(self.detail_url)

        self.assertEqual(response.status_code, 204)

        self.assertFalse(
            Book.objects.filter(pk=self.book.pk).exists()
        )

    def test_user_with_add_permission_can_create(self):

        permission = Permission.objects.get(
            content_type__app_label="library1",
            codename="add_book"
        )

        self.normal_user.user_permissions.add(permission)

        self.authenticate(self.normal_user)

        response = self.client.post(
            self.list_url, self.data
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(Book.objects.count(), 2)
