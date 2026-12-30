from django.contrib.auth.models import User
from django.db import models


class UserProfile(models.Model):
    ROLE_CHOICES = [
        ("worker", "Worker"),
        ("employer", "Employer"),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="worker")
    phone = models.CharField(max_length=20, blank=True)
    location = models.CharField(max_length=100, default="Madurai")
    skills = models.JSONField(default=list, blank=True)
    availability = models.CharField(max_length=50, default="Immediate")
    expected_salary = models.PositiveIntegerField(default=700)
    bio = models.TextField(blank=True)
    company_name = models.CharField(max_length=150, blank=True)
    verified = models.BooleanField(default=False)

    def __str__(self) -> str:
        return f"{self.user.username} ({self.role})"


class JobListing(models.Model):
    CATEGORY_CHOICES = [
        ("Catering", "Catering"),
        ("Construction", "Construction"),
        ("Agriculture", "Agriculture"),
        ("Event Helper", "Event Helper"),
        ("Housekeeping", "Housekeeping"),
        ("Delivery", "Delivery"),
        ("Retail", "Retail"),
        ("Warehouse", "Warehouse"),
    ]

    title = models.CharField(max_length=200)
    employer_name = models.CharField(max_length=150)
    employer_user = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True, related_name="posted_jobs"
    )
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    location = models.CharField(max_length=100, db_index=True)
    salary = models.PositiveIntegerField()
    salary_unit = models.CharField(max_length=20, default="day")
    working_hours = models.CharField(max_length=100)
    job_date = models.DateField(db_index=True)
    availability = models.CharField(max_length=50, default="Immediate")
    description = models.TextField()
    verified = models.BooleanField(default=True)
    verification_flags = models.JSONField(default=list, blank=True)
    featured = models.BooleanField(default=False)
    is_sample = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-featured", "-created_at"]

    def __str__(self) -> str:
        return f"{self.title} - {self.location}"


class JobApplication(models.Model):
    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Shortlisted", "Shortlisted"),
        ("Accepted", "Accepted"),
        ("Declined", "Declined"),
    ]

    job = models.ForeignKey(JobListing, on_delete=models.CASCADE, related_name="applications")
    worker = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True, related_name="applications"
    )
    worker_name = models.CharField(max_length=150)
    worker_location = models.CharField(max_length=100, blank=True)
    note = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Pending")
    applied_at = models.DateField(auto_now_add=True)

    class Meta:
        ordering = ["-applied_at", "-id"]

    def __str__(self) -> str:
        return f"{self.worker_name} -> {self.job.title} ({self.status})"


class WorkerEnquiry(models.Model):
    STATUS_CHOICES = [
        ("Open", "Open"),
        ("Replied", "Replied"),
    ]

    job = models.ForeignKey(JobListing, on_delete=models.CASCADE, related_name="enquiries")
    worker_name = models.CharField(max_length=150)
    message = models.TextField()
    reply = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Open")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class Notification(models.Model):
    user = models.ForeignKey(
        User, on_delete=models.CASCADE, null=True, blank=True, related_name="notifications"
    )
    title = models.CharField(max_length=200)
    message = models.TextField()
    notification_type = models.CharField(max_length=30, default="match")
    read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
