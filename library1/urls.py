from django.urls import include, path
from . import views
from rest_framework.authtoken.views import obtain_auth_token

path('api/token/', obtain_auth_token),
urlpatterns = [
    path('', views.BookListView.as_view(), name="book_list"),
    path('borrow_list/', views.borrow_list, name="borrow_list"),
    path('addbook/', views.BookCreateView.as_view(), name="add_book"),
    path('api/books/', views.BookListAPI.as_view()),
    path('api/token/', obtain_auth_token),
    path('api/books/<int:pk>/', views.BookDetailAPI.as_view()),
    path('registration/signup', views.signup, name="signup"),
    path('accounts/', include('django.contrib.auth.urls')),
    path('books/<int:pk>/', views.BookDetailView.as_view(), name="book_details"),
    path('books/<int:pk>/edit/', views.edit_book, name="edit_book"),
]