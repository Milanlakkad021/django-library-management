from django.shortcuts import get_object_or_404, render, redirect
from django.urls import reverse_lazy
from django.db.models import Q
from rest_framework import generics, filters
from .models import Book, Borrowrecord, Member
from .forms import BookForm
from .serializers import BookSerializer, BorrowRecordSerializer, MemberSerializer, RegisterSerializer
from django.contrib.auth.decorators import (login_required, permission_required)
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.mixins import (LoginRequiredMixin, PermissionRequiredMixin)
from django.views.generic import (CreateView, ListView, DetailView)
from rest_framework import generics
from rest_framework.permissions import (DjangoModelPermissionsOrAnonReadOnly, AllowAny, IsAdminUser)
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.filters import SearchFilter
from .pagination import BookPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.authentication import TokenAuthentication
from .permissions import IsStaffOrReadOnly
from django.utils import timezone
from django.shortcuts import get_object_or_404
from django.db import transaction


# ==========================================
# REST API
# ==========================================
class DashboardAPI(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        data = {
            "total_books": Book.objects.count(),

            "total_members": Member.objects.count(),

            "borrowed_books": Borrowrecord.objects.filter(
                returndate__isnull=True
            ).count(),

            "returned_books": Borrowrecord.objects.filter(
                returndate__isnull=False
            ).count()
        }

        return Response(data)
    
class BookListAPI(generics.ListCreateAPIView):
    queryset = Book.objects.all().order_by('id')
    serializer_class = BookSerializer
    permission_classes = [IsStaffOrReadOnly]
    pagination_class = BookPagination

    filter_backends = [filters.SearchFilter]
    search_fields = ['title', 'author', 'isbn']
    

class BookDetailAPI(generics.RetrieveUpdateDestroyAPIView):
    queryset = Book.objects.all()
    serializer_class = BookSerializer

    permission_classes = [IsStaffOrReadOnly]

class LogoutAPI(APIView):

    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):

        request.auth.delete()

        return Response({
            "message": "Logout successful"
        })

class RegisterAPI(generics.CreateAPIView):

    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

class UserProfileAPI(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        return Response({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "is_staff": user.is_staff,
            "is_superuser": user.is_superuser
        })

class MemberListAPI(generics.ListCreateAPIView):
    queryset = Member.objects.all().order_by('id')
    serializer_class = MemberSerializer
    permission_classes = [IsAdminUser]


class MemberDetailAPI(generics.RetrieveUpdateDestroyAPIView):
    queryset = Member.objects.all()
    serializer_class = MemberSerializer
    permission_classes = [IsAdminUser]

class BorrowRecordListAPI(generics.ListCreateAPIView):

    queryset = Borrowrecord.objects.select_related(
        'book', 'member'
    ).order_by('-id')

    serializer_class = BorrowRecordSerializer
    permission_classes = [IsAdminUser]

    @transaction.atomic
    def create(self, request, *args, **kwargs):

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        book = serializer.validated_data['book']

        Book.objects.select_for_update().get(pk=book.pk)

        if Borrowrecord.objects.filter(
            book=book,
            returndate__isnull=True
        ).exists():

            return Response({
                'error': 'Book is already borrowed'
            }, status=400)

        serializer.save(
            borrowdate=timezone.localdate(),
            returndate=None
        )

        return Response(serializer.data, status=201)


class ReturnBookAPI(APIView):

    permission_classes = [IsAdminUser]

    @transaction.atomic
    def post(self, request, pk):

        record = get_object_or_404(
            Borrowrecord.objects.select_for_update(),
            pk=pk
        )

        if record.returndate is not None:
            return Response({
                'error': 'Book already returned'
            }, status=400)

        record.returndate = timezone.localdate()
        record.save()

        return Response({
            'message': 'Book returned successfully'
        })
        
# ==========================================
# User Registration
# ==========================================

def signup(request):

    if request.method == "POST":
        form = UserCreationForm(request.POST)

        if form.is_valid():
            form.save()
            return redirect("login")

    else:
        form = UserCreationForm()

    return render(request, "registration/signup.html", {
        "form": form
    })


# ==========================================
# Book List, Search, Pagination and Dashboard
# ==========================================

class BookListView(ListView):

    model = Book
    template_name = "book_list.html"
    context_object_name = "books"
    paginate_by = 5
    ordering = ["id"]

    def get_queryset(self):

        queryset = super().get_queryset()

        search = self.request.GET.get("search", "").strip()

        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(author__icontains=search) |
                Q(isbn__icontains=search)
            )

        return queryset

    def get_context_data(self, **kwargs):

        context = super().get_context_data(**kwargs)

        context["total_books"] = Book.objects.count()

        context["total_members"] = Member.objects.count()

        context["borrowed_books"] = Borrowrecord.objects.filter(
            returndate__isnull=True
        ).count()

        context["returned_books"] = Borrowrecord.objects.filter(
            returndate__isnull=False
        ).count()

        return context


# ==========================================
# Book Details
# ==========================================

class BookDetailView(DetailView):

    model = Book
    template_name = "book_details.html"
    context_object_name = "book"


# ==========================================
# Add Book
# ==========================================

class BookCreateView(
    LoginRequiredMixin,
    PermissionRequiredMixin,
    CreateView
):

    model = Book
    form_class = BookForm
    template_name = "add_book.html"
    success_url = reverse_lazy("book_list")

    permission_required = "library1.add_book"


# ==========================================
# Edit Book
# ==========================================

@login_required
@permission_required(
    "library1.change_book",
    raise_exception=True
)
def edit_book(request, pk):

    book = get_object_or_404(Book, pk=pk)

    if request.method == "POST":

        form = BookForm(
            request.POST,
            request.FILES,
            instance=book
        )

        if form.is_valid():
            form.save()
            return redirect("book_details", pk=book.pk)

    else:
        form = BookForm(instance=book)

    return render(request, "edit_book.html", {
        "form": form,
        "book": book
    })


# ==========================================
# Borrow Records
# ==========================================

@login_required
@permission_required(
    "library1.view_borrowrecord",
    raise_exception=True
)
def borrow_list(request):

    sort = request.GET.get("sort")

    records = Borrowrecord.objects.select_related(
        "book", "member"
    )

    if sort == "member":
        records = records.order_by("member__name")

    else:
        records = records.order_by("-borrowdate")

    return render(request, "borrow_list.html", {
        "records": records
    })
