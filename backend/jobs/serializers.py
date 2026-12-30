from django.contrib.auth.models import User
from rest_framework import serializers

from .models import JobApplication, JobListing, Notification, UserProfile, WorkerEnquiry


class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)
    name = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = [
            "id",
            "username",
            "email",
            "name",
            "role",
            "phone",
            "location",
            "skills",
            "availability",
            "expected_salary",
            "bio",
            "company_name",
            "verified",
        ]

    def get_name(self, obj: UserProfile) -> str:
        if obj.role == "employer" and obj.company_name:
            return obj.company_name
        return obj.user.get_full_name() or obj.user.username


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    role = serializers.ChoiceField(choices=["worker", "employer"], default="worker")
    location = serializers.CharField(max_length=100, default="Madurai")
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)

    def validate_email(self, value: str) -> str:
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def create(self, validated_data):
        email = validated_data["email"]
        user = User.objects.create_user(
            username=email,
            email=email,
            password=validated_data["password"],
            first_name=validated_data["name"],
        )
        profile = UserProfile.objects.create(
            user=user,
            role=validated_data["role"],
            location=validated_data.get("location", "Madurai"),
            phone=validated_data.get("phone", ""),
            company_name=validated_data["name"] if validated_data["role"] == "employer" else "",
        )
        return profile


class JobListingSerializer(serializers.ModelSerializer):
    employer = serializers.CharField(source="employer_name")
    salaryUnit = serializers.CharField(source="salary_unit", default="day")
    workingHours = serializers.CharField(source="working_hours")
    jobDate = serializers.DateField(source="job_date")
    verificationFlags = serializers.JSONField(source="verification_flags", read_only=True)
    isSample = serializers.BooleanField(source="is_sample", default=False)

    class Meta:
        model = JobListing
        fields = [
            "id",
            "title",
            "employer",
            "category",
            "location",
            "salary",
            "salaryUnit",
            "workingHours",
            "jobDate",
            "availability",
            "description",
            "verified",
            "verificationFlags",
            "featured",
            "isSample",
            "created_at",
        ]
        read_only_fields = ["verified", "verificationFlags", "created_at"]


class JobApplicationSerializer(serializers.ModelSerializer):
    jobTitle = serializers.CharField(source="job.title", read_only=True)
    employer = serializers.CharField(source="job.employer_name", read_only=True)
    workerName = serializers.CharField(source="worker_name")
    workerLocation = serializers.CharField(source="worker_location", required=False, allow_blank=True)
    appliedAt = serializers.DateField(source="applied_at", read_only=True)

    class Meta:
        model = JobApplication
        fields = [
            "id",
            "job",
            "jobTitle",
            "employer",
            "workerName",
            "workerLocation",
            "note",
            "status",
            "appliedAt",
        ]


class WorkerEnquirySerializer(serializers.ModelSerializer):
    jobTitle = serializers.CharField(source="job.title", read_only=True)
    workerName = serializers.CharField(source="worker_name")

    class Meta:
        model = WorkerEnquiry
        fields = ["id", "job", "jobTitle", "workerName", "message", "reply", "status", "created_at"]


class NotificationSerializer(serializers.ModelSerializer):
    type = serializers.CharField(source="notification_type")

    class Meta:
        model = Notification
        fields = ["id", "title", "message", "type", "read", "created_at"]
