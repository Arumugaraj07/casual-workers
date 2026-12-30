from django.urls import path

from . import views

urlpatterns = [
    path("auth/register/", views.register_view, name="register"),
    path("auth/login/", views.login_view, name="login"),
    path("jobs/", views.job_list_create, name="job-list-create"),
    path("jobs/<int:pk>/", views.job_detail, name="job-detail"),
    path("applications/", views.application_list_create, name="application-list-create"),
    path("applications/<int:pk>/", views.application_update, name="application-update"),
    path("enquiries/", views.enquiry_list_create, name="enquiry-list-create"),
    path("enquiries/<int:pk>/", views.enquiry_reply, name="enquiry-reply"),
    path("notifications/", views.notification_list_update, name="notifications"),
    path("ai/assistant/", views.ai_assistant_view, name="ai-assistant"),
]
