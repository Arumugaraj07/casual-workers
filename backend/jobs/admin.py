from django.contrib import admin

from .models import JobApplication, JobListing, Notification, UserProfile, WorkerEnquiry

admin.site.register(UserProfile)
admin.site.register(JobListing)
admin.site.register(JobApplication)
admin.site.register(WorkerEnquiry)
admin.site.register(Notification)
