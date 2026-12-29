from django.urls import include, path
from . import views
from rest_framework.authtoken.views import obtain_auth_token



urlpatterns = [
    path('api/dashboard/', views.DashboardAPI.as_view()),
    path('', views.BookListView.as_view(), name="book_list"),
    path('api/logout/', views.LogoutAPI.as_view(), name='api_logout'),
    path('api/profile/', views.UserProfileAPI.as_view()),
    path('api/token/', obtain_auth_token, name='api_token'),
    path('api/members/', views.MemberListAPI.as_view()),
    path('api/members/<int:pk>/', views.MemberDetailAPI.as_view()),
    path('api/borrowrecords/',views.BorrowRecordListAPI.as_view()),
    path('api/borrowrecords/<int:pk>/return/',views.ReturnBookAPI.as_view()),
    path('api/register/', views.RegisterAPI.as_view()),


    path('borrow_list/', views.borrow_list, name="borrow_list"),
    path('addbook/', views.BookCreateView.as_view(), name="add_book"),
    path('api/books/', views.BookListAPI.as_view()),
    path('api/books/<int:pk>/', views.BookDetailAPI.as_view()),
    path('registration/signup', views.signup, name="signup"),
    path('accounts/', include('django.contrib.auth.urls')),
    path('books/<int:pk>/', views.BookDetailView.as_view(), name="book_details"),
    path('books/<int:pk>/edit/', views.edit_book, name="edit_book"),
]