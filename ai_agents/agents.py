
from __future__ import annotations

import json
import logging
import re
import urllib.request
from datetime import date, timedelta
from decimal import Decimal, InvalidOperation
from typing import Any, Dict, List, Optional

from .config import get_ai_config

logger = logging.getLogger(__name__)

CATEGORY_KEYWORDS = {
    "Catering": [
        "catering", "cook", "cooking", "kitchen", "buffet",
        "server", "food", "banquet", "waiter"
    ],
    "Construction": [
        "construction", "mason", "builder", "painting",
        "tiling", "site", "brick"
    ],
    "Agriculture": [
        "agriculture", "farm", "farming", "harvest",
        "crop", "nursery", "agro"
    ],
    "Event Helper": [
        "event", "stage", "sound", "lighting",
        "wedding setup", "crowd"
    ],
    "Housekeeping": [
        "housekeeping", "clean", "cleaning", "maid",
        "janitor", "sanitization"
    ],
    "Delivery": [
        "delivery", "driver", "rider", "parcel",
        "courier", "dispatch"
    ],
    "Retail": [
        "retail", "store", "shop", "supermarket",
        "billing", "shelf", "cashier"
    ],
    "Warehouse": [
        "warehouse", "packing", "loader", "loading",
        "inventory", "godown", "logistics"
    ],
}

KNOWN_CITIES = [
    "Madurai",
    "Chennai",
    "Coimbatore",
    "Trichy",
    "Salem",
    "Bengaluru",
    "Hyderabad",
    "Kochi",
]

SUSPICIOUS_TERMS = [
    "registration fee",
    "advance payment",
    "pay deposit",
    "processing fee",
    "send money",
    "whatsapp otp",
]


def safe_number(value: Any) -> float:
    """Convert salary values safely."""
    try:
        if value is None or value == "":
            return 0.0
        return float(Decimal(str(value)))
    except (InvalidOperation, ValueError, TypeError):
        return 0.0


class RequestUnderstandingAgent:
    """Understands worker requests using AI and local fallback."""

    name = "Request Understanding Agent"

    def parse(self, query: str) -> Dict[str, Any]:
        config = get_ai_config()

        # Always parse locally first.
        fallback = self._parse_deterministic(query)

        result = None

        if config.has_live_llm and config.provider == "gemini":
            result = self._parse_with_gemini(
                query,
                config.gemini_api_key,
                config.model_name,
            )

        elif config.has_live_llm and config.provider == "openai":
            result = self._parse_with_openai(
                query,
                config.openai_api_key,
                config.model_name,
            )

        if not result:
            return fallback

        categories = list(CATEGORY_KEYWORDS.keys())

        category = result.get("category")
        if category:
            category = next(
                (
                    item for item in categories
                    if item.lower() == str(category).strip().lower()
                ),
                None,
            )

        location = result.get("location")
        if location:
            location = str(location).strip().title()

        job_date = result.get("job_date")
        if job_date:
            try:
                job_date = date.fromisoformat(
                    str(job_date)[:10]
                ).isoformat()
            except ValueError:
                job_date = None

        min_salary = result.get("min_salary")

        return {
            "raw_query": query,
            "category": category or fallback.get("category"),
            "location": location or fallback.get("location"),
            "job_date": job_date or fallback.get("job_date"),
            "availability": (
                result.get("availability")
                or fallback.get("availability")
            ),
            "min_salary": (
                int(safe_number(min_salary))
                if min_salary is not None
                else fallback.get("min_salary")
            ),
        }

    def _parse_with_gemini(
        self,
        query: str,
        api_key: str,
        model: str,
    ) -> Optional[Dict[str, Any]]:
        """Extract filters using Gemini."""

        try:
            from google import genai

            client = genai.Client(api_key=api_key)

            today = date.today().isoformat()
            categories = list(CATEGORY_KEYWORDS.keys())

            prompt = f"""
You are the request understanding agent for Casual Workers.

Understand the user's job search request.
The user may write in English, Tamil or Thanglish.

Extract:
- category: one of {categories}, or null
- location: city name or null
- job_date: YYYY-MM-DD or null
- availability: Immediate, Tomorrow, This Week, or null
- min_salary: minimum daily salary in rupees, or null

Today's date: {today}

Rules:
- "innaiku" and "today" mean today.
- "naalaiku" and "tomorrow" mean tomorrow.
- "Coimbatore-la" means Coimbatore.
- "catering velai" means Catering.
- Do not guess missing filters.
- Only extract salary when a minimum salary is requested.
- Return valid JSON only.

User request: {query}
"""

            response = client.models.generate_content(
                model=model,
                contents=prompt,
                config={
                    "response_mime_type": "application/json",
                    "temperature": 0,
                },
            )

            return json.loads(response.text or "{}")

        except Exception:
            logger.exception("Gemini request understanding failed.")
            return None

    def _parse_with_openai(
        self,
        query: str,
        api_key: str,
        model: str,
    ) -> Optional[Dict[str, Any]]:
        """Extract filters using OpenAI."""

        system_prompt = (
            "Extract JSON with keys: category, location, job_date, "
            "availability, min_salary. Categories: Catering, Construction, "
            "Agriculture, Event Helper, Housekeeping, Delivery, Retail, "
            "Warehouse. Use null for missing fields. "
            f"Today's date is {date.today().isoformat()}. "
            "Understand Tamil and Thanglish. Return JSON only."
        )

        payload = json.dumps({
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": query},
            ],
            "temperature": 0,
        }).encode("utf-8")

        req = urllib.request.Request(
            "https://api.openai.com/v1/chat/completions",
            data=payload,
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}",
            },
            method="POST",
        )

        try:
            with urllib.request.urlopen(req, timeout=8) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                content = data["choices"][0]["message"]["content"]
                return json.loads(content)

        except Exception:
            logger.exception("OpenAI request understanding failed.")
            return None

    def _parse_deterministic(self, query: str) -> Dict[str, Any]:
        """Local filter extraction."""

        lower = query.lower()

        detected_category = None

        for category, keywords in CATEGORY_KEYWORDS.items():
            if any(
                re.search(r"\b" + re.escape(keyword) + r"\b", lower)
                for keyword in keywords
            ):
                detected_category = category
                break

        detected_location = None

        for city in KNOWN_CITIES:
            if city.lower() in lower:
                detected_location = city
                break

        today = date.today()

        detected_date = None
        availability = None

        if any(
            word in lower
            for word in [
                "today", "innaiku", "indru",
                "now", "immediate", "urgent"
            ]
        ):
            detected_date = today.isoformat()
            availability = "Immediate"

        elif any(
            word in lower
            for word in ["tomorrow", "naalaiku", "nalai"]
        ):
            detected_date = (
                today + timedelta(days=1)
            ).isoformat()
            availability = "Tomorrow"

        elif "this week" in lower:
            availability = "This Week"

        salary_match = re.search(
            r"(?:₹|rs\.?|rupees|paying|salary|at least)\s*(\d{3,6})",
            lower,
        )

        min_salary = (
            int(salary_match.group(1))
            if salary_match
            else None
        )

        return {
            "raw_query": query,
            "category": detected_category,
            "location": detected_location,
            "job_date": detected_date,
            "availability": availability,
            "min_salary": min_salary,
        }


class JobSearchAgent:
    """Searches jobs using the extracted filters."""

    name = "Job Search Agent"

    def search(
        self,
        jobs: List[Dict[str, Any]],
        intent: Dict[str, Any],
    ) -> List[Dict[str, Any]]:

        results = []

        category_filter = intent.get("category")
        location_filter = intent.get("location")
        date_filter = intent.get("job_date")
        min_salary = intent.get("min_salary")

        for job in jobs:

            # Category filter
            if category_filter:
                job_category = str(
                    job.get("category", "")
                ).strip().lower()

                if job_category != category_filter.lower():
                    continue

            # Location filter
            if location_filter:
                job_location = str(
                    job.get("location", "")
                ).strip().lower()

                if job_location != location_filter.lower():
                    continue

            # Date filter
            if date_filter:
                job_date = str(
                    job.get("job_date")
                    or job.get("jobDate")
                    or ""
                ).strip()

                if job_date[:10] != date_filter:
                    continue

            # Minimum salary filter
            if min_salary is not None:
                if safe_number(job.get("salary")) < safe_number(min_salary):
                    continue

            results.append(job)

        return results


class MatchingAgent:
    """Scores and ranks matching jobs."""

    name = "Matching Agent"

    def rank(
        self,
        jobs: List[Dict[str, Any]],
        intent: Dict[str, Any],
        worker_profile: Optional[Dict[str, Any]] = None,
    ) -> List[Dict[str, Any]]:

        def score(job: Dict[str, Any]) -> float:
            pts = 0.0

            if job.get("verified", True):
                pts += 25.0

            if (
                intent.get("category")
                and job.get("category") == intent["category"]
            ):
                pts += 30.0

            if (
                intent.get("location")
                and str(job.get("location", "")).lower()
                == intent["location"].lower()
            ):
                pts += 25.0

            if worker_profile:
                skills = [
                    str(skill).lower()
                    for skill in worker_profile.get("skills", [])
                ]

                if str(job.get("category", "")).lower() in skills:
                    pts += 15.0

            pts += min(
                safe_number(job.get("salary")) / 100.0,
                15.0,
            )

            return pts

        return sorted(jobs, key=score, reverse=True)


class VerificationAgent:
    """Flags suspicious or incomplete job listings."""

    name = "Verification Agent"

    def inspect(self, job: Dict[str, Any]) -> Dict[str, Any]:

        flags: List[str] = []

        title = str(job.get("title", "")).strip()
        description = str(job.get("description", "")).strip()

        working_hours = str(
            job.get("working_hours")
            or job.get("workingHours")
            or ""
        ).strip()

        salary = safe_number(job.get("salary"))

        if len(title) < 5:
            flags.append("Job title is too short or missing.")

        if salary < 250:
            flags.append(
                "Daily salary appears unusually low (< ₹250/day)."
            )

        if salary > 10000:
            flags.append(
                "Daily salary exceeds typical casual-work range (> ₹10,000/day)."
            )

        if not working_hours:
            flags.append("Working hours are missing.")

        if len(description) < 20:
            flags.append(
                "Job description is incomplete (< 20 characters)."
            )

        combined_text = f"{title} {description}".lower()

        for term in SUSPICIOUS_TERMS:
            if term in combined_text:
                flags.append(
                    f"Suspicious phrase detected: '{term}'."
                )

        return {
            "verified": len(flags) == 0,
            "flags": flags,
        }


class NotificationAgent:
    """Generates alerts for matching workers."""

    name = "Notification Agent"

    def create_alerts(
        self,
        job: Dict[str, Any],
        worker_profiles: List[Dict[str, Any]],
    ) -> List[Dict[str, Any]]:

        alerts = []

        job_cat = str(
            job.get("category", "")
        ).lower()

        job_loc = str(
            job.get("location", "")
        ).lower()

        for worker in worker_profiles:

            skills = [
                str(skill).lower()
                for skill in worker.get("skills", [])
            ]

            worker_loc = str(
                worker.get("location", "")
            ).lower()

            if job_cat in skills or (
                job_loc and job_loc == worker_loc
            ):
                alerts.append({
                    "worker_id": worker.get("id"),
                    "title": (
                        f"New {job.get('category')} Match "
                        f"in {job.get('location')}"
                    ),
                    "message": (
                        f"{job.get('title')} at "
                        f"{job.get('employer')} "
                        f"(₹{job.get('salary')}/day) "
                        "matches your profile."
                    ),
                    "type": "match",
                })

        return alerts
