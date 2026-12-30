from datetime import date, timedelta
from django.core.management.base import BaseCommand
from jobs.models import JobListing


class Command(BaseCommand):
    help = "Seeds clearly labelled sample job listings for Casual Workers development."

    def handle(self, *args, **options):
        today = date.today()
        tomorrow = today + timedelta(days=1)

        sample_jobs = [
            {
                "title": "Wedding Catering Server & Buffet Helper",
                "employer_name": "Meenakshi Grand Catering",
                "category": "Catering",
                "location": "Madurai",
                "salary": 900,
                "working_hours": "7:00 AM - 3:00 PM",
                "job_date": today,
                "availability": "Immediate",
                "description": "Assist with morning breakfast and afternoon wedding lunch buffet setup in Anna Nagar, Madurai.",
                "featured": True,
                "is_sample": True,
            },
            {
                "title": "Hotel & Guest House Housekeeping Staff",
                "employer_name": "Vaigai Heritage Residency",
                "category": "Housekeeping",
                "location": "Madurai",
                "salary": 750,
                "working_hours": "8:00 AM - 4:00 PM",
                "job_date": today,
                "availability": "Immediate",
                "description": "Room cleaning, linen change, and lobby sanitization near Periyar Bus Stand, Madurai.",
                "featured": True,
                "is_sample": True,
            },
            {
                "title": "Evening Banquet Kitchen Prep Helper",
                "employer_name": "Annapoorna Events & Caterers",
                "category": "Catering",
                "location": "Madurai",
                "salary": 850,
                "working_hours": "3:00 PM - 11:00 PM",
                "job_date": today,
                "availability": "Immediate",
                "description": "Vegetable cutting, vessel organization, and counter replenishment in KK Nagar, Madurai.",
                "featured": True,
                "is_sample": True,
            },
            {
                "title": "Warehouse Packing & Dispatch Loader",
                "employer_name": "Kaveri Logistics Hub",
                "category": "Warehouse",
                "location": "Chennai",
                "salary": 950,
                "working_hours": "8:00 AM - 5:00 PM",
                "job_date": today,
                "availability": "Immediate",
                "description": "Scan barcodes, pack e-commerce cartons, and load local delivery vans at Ambattur.",
                "featured": True,
                "is_sample": True,
            },
            {
                "title": "Residential Site Mason & Plastering Helper",
                "employer_name": "Sri Murugan Builders",
                "category": "Construction",
                "location": "Coimbatore",
                "salary": 1100,
                "working_hours": "8:00 AM - 5:30 PM",
                "job_date": tomorrow,
                "availability": "Tomorrow",
                "description": "Mix mortar, carry bricks, and assist lead mason on a 2-floor residential site.",
                "featured": True,
                "is_sample": True,
            },
        ]

        created_count = 0
        for item in sample_jobs:
            _, created = JobListing.objects.get_or_create(
                title=item["title"],
                employer_name=item["employer_name"],
                defaults=item,
            )
            if created:
                created_count += 1

        self.stdout.write(
            self.style.SUCCESS(f"Seeded {created_count} new sample job listings.")
        )
