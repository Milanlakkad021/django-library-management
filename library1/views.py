from django.shortcuts import get_object_or_404, render,redirect
from django.urls import reverse_lazy
from .models import Book, Borrowrecord, Member
from .forms import BookForm
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import UserCreationForm
from django.views.generic import CreateView, ListView, DetailView
from django.contrib.auth.mixins import LoginRequiredMixin
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .serializers import BookSerializer
from rest_framework import generics
from rest_framework.permissions import IsAuthenticatedOrReadOnly

class BookListAPI(generics.ListCreateAPIView):
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]
    
@api_view(["GET", "POST"])
def book_list_api(request):
    if request.method == "GET":
        books = Book.objects.all()
        serializer = BookSerializer(books, many=True)
        return Response(serializer.data)
    serializer = BookSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data,status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)

class BookDetailAPI(generics.RetrieveUpdateDestroyAPIView):
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

@api_view(["GET", "PUT", "DELETE"])
def book_detail_api(request, pk):
    book = get_object_or_404(Book, pk=pk)

    if request.method == "GET":
        serializer = BookSerializer(book)
        return Response(serializer.data)

    if request.method == "PUT":
        serializer = BookSerializer(book, data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    if request.method == "DELETE":
        book.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


def signup(request):
    if request.method == "POST":
        form = UserCreationForm(request.POST)
        if form.is_valid():
            form.save()
            return redirect("login")
    else:
        form = UserCreationForm()
    return render(request, "registration/signup.html", {"form": form})

def book_list(request):
    books = Book.objects.all()
    context = {
        "books" : books
    }
    return render(request, "book_list.html", context)

class BookListView(ListView):
    model = Book
    template_name = "book_list.html"
    context_object_name = "books"

def book_details(request, pk):
    book = get_object_or_404(Book, pk=pk)
    context = {
        "book" : book
    }
    
    return render(request, "book_details.html", context)

class BookDetailView(DetailView):
    model = Book
    template_name = "book_details.html"
    context_object_name = "book"

@login_required
def add_book(request):
    if request.method == "POST":
        form = BookForm(request.POST)
        if form.is_valid():
            form.save()
            return redirect("book_list")
    else:
        form = BookForm()
    return render(request, "add_book.html", {"form": form})

class BookCreateView(LoginRequiredMixin, CreateView):
    model = Book
    form_class = BookForm
    template_name = "add_book.html"
    success_url = reverse_lazy("book_list")

@login_required
def edit_book(request, pk):
    book = get_object_or_404(Book, pk=pk)
    if request.method == "POST":
        form = BookForm(request.POST, request.FILES, instance=book)
        if form.is_valid():
            form.save()
            return redirect("book_details", pk=book.pk)
    else:
        form = BookForm(instance=book)
    return render(request, "edit_book.html", {"form": form, "book": book})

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