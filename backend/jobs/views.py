
from django.contrib.auth import authenticate
from django.db.models import Q
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view
from rest_framework.response import Response

from ai_agents.orchestrator import CasualWorkersOrchestrator

from .models import JobApplication, JobListing, Notification, UserProfile, WorkerEnquiry
from .serializers import (
    JobApplicationSerializer,
    JobListingSerializer,
    NotificationSerializer,
    RegisterSerializer,
    UserProfileSerializer,
    WorkerEnquirySerializer,
)

orchestrator = CasualWorkersOrchestrator()


@api_view(["POST"])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    profile = serializer.save()
    token, _ = Token.objects.get_or_create(user=profile.user)

    return Response(
        {
            "token": token.key,
            "user": UserProfileSerializer(profile).data,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
def login_view(request):
    email = request.data.get("email", "").strip()
    password = request.data.get("password", "")

    user = authenticate(username=email, password=password)

    if not user:
        return Response(
            {"error": "Invalid email or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    token, _ = Token.objects.get_or_create(user=user)
    profile, _ = UserProfile.objects.get_or_create(user=user)

    return Response(
        {
            "token": token.key,
            "user": UserProfileSerializer(profile).data,
        }
    )


@api_view(["GET", "POST"])
def job_list_create(request):
    if request.method == "GET":
        qs = JobListing.objects.all()

        search = request.query_params.get("search")
        category = request.query_params.get("category")
        location = request.query_params.get("location")
        job_date = request.query_params.get("date")
        min_salary = request.query_params.get("min_salary")

        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(employer_name__icontains=search)
                | Q(description__icontains=search)
                | Q(location__icontains=search)
            )

        if category and category != "All":
            qs = qs.filter(category=category)

        if location and location != "All Locations":
            qs = qs.filter(location__iexact=location)

        if job_date:
            qs = qs.filter(job_date=job_date)

        if min_salary:
            try:
                qs = qs.filter(salary__gte=int(min_salary))
            except ValueError:
                return Response(
                    {"error": "min_salary must be an integer."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        return Response(JobListingSerializer(qs, many=True).data)

    serializer = JobListingSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    verification = orchestrator.verify_new_listing(request.data)

    job = serializer.save(
        employer_user=request.user if request.user.is_authenticated else None,
        verified=verification["verified"],
        verification_flags=verification["flags"],
    )

    worker_profiles = [
        {
            "id": p.user_id,
            "skills": p.skills,
            "location": p.location,
        }
        for p in UserProfile.objects.filter(role="worker")
    ]

    alerts = orchestrator.generate_alerts_for_job(
        {
            "title": job.title,
            "employer": job.employer_name,
            "category": job.category,
            "location": job.location,
            "salary": job.salary,
        },
        worker_profiles,
    )

    for alert in alerts:
        Notification.objects.create(
            user_id=alert["worker_id"],
            title=alert["title"],
            message=alert["message"],
            notification_type=alert["type"],
        )

    return Response(
        JobListingSerializer(job).data,
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET", "PATCH", "DELETE"])
def job_detail(request, pk):
    try:
        job = JobListing.objects.get(pk=pk)
    except JobListing.DoesNotExist:
        return Response(
            {"error": "Job not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if request.method == "GET":
        return Response(JobListingSerializer(job).data)

    if request.method == "PATCH":
        serializer = JobListingSerializer(
            job,
            data=request.data,
            partial=True,
        )

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer.save()
        return Response(serializer.data)

    job.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["GET", "POST"])
def application_list_create(request):
    if request.method == "GET":
        qs = JobApplication.objects.select_related("job").all()

        return Response(
            JobApplicationSerializer(qs, many=True).data
        )

    serializer = JobApplicationSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    app = serializer.save(
        worker=request.user if request.user.is_authenticated else None
    )

    return Response(
        JobApplicationSerializer(app).data,
        status=status.HTTP_201_CREATED,
    )


@api_view(["PATCH"])
def application_update(request, pk):
    try:
        app = JobApplication.objects.get(pk=pk)
    except JobApplication.DoesNotExist:
        return Response(
            {"error": "Application not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    new_status = request.data.get("status")

    if new_status not in dict(JobApplication.STATUS_CHOICES):
        return Response(
            {"error": "Invalid status."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    app.status = new_status
    app.save(update_fields=["status"])

    return Response(JobApplicationSerializer(app).data)


@api_view(["GET", "POST"])
def enquiry_list_create(request):
    if request.method == "GET":
        qs = WorkerEnquiry.objects.select_related("job").all()

        return Response(
            WorkerEnquirySerializer(qs, many=True).data
        )

    serializer = WorkerEnquirySerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )

    enq = serializer.save()

    return Response(
        WorkerEnquirySerializer(enq).data,
        status=status.HTTP_201_CREATED,
    )


@api_view(["PATCH"])
def enquiry_reply(request, pk):
    try:
        enq = WorkerEnquiry.objects.get(pk=pk)
    except WorkerEnquiry.DoesNotExist:
        return Response(
            {"error": "Enquiry not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    reply = request.data.get("reply", "").strip()

    if not reply:
        return Response(
            {"error": "Reply cannot be empty."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    enq.reply = reply
    enq.status = "Replied"
    enq.save(update_fields=["reply", "status"])

    return Response(WorkerEnquirySerializer(enq).data)


@api_view(["GET", "PATCH"])
def notification_list_update(request):
    if request.method == "GET":
        qs = Notification.objects.all()

        return Response(
            NotificationSerializer(qs, many=True).data
        )

    notif_id = request.data.get("id")

    if notif_id:
        Notification.objects.filter(pk=notif_id).update(read=True)

    return Response({"updated": True})


# ==========================================
# AI ASSISTANT - GEMINI + SUPABASE JOBS
# ==========================================

@api_view(["POST"])
def ai_assistant_view(request):
    query = str(request.data.get("query", "")).strip()

    if not query:
        return Response(
            {"error": "Please enter a job search request."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Receive jobs from React frontend (Supabase)
    jobs = request.data.get("jobs", [])

    if not isinstance(jobs, list):
        return Response(
            {"error": "Jobs must be provided as a list."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not all(isinstance(job, dict) for job in jobs):
        return Response(
            {"error": "Each job must be a valid object."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Send Supabase jobs to AI agent orchestrator
    try:
        result = orchestrator.handle_worker_query(query, jobs)
        return Response(result)

    except Exception:
        return Response(
            {
                "error": "AI Assistant is temporarily unavailable.",
                "reply": "Sorry, I could not process your request right now.",
                "agents": [],
                "matches": [],
            },
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
