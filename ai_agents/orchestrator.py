from typing import Any, Dict, List, Optional

from .agents import (
    JobSearchAgent,
    MatchingAgent,
    NotificationAgent,
    RequestUnderstandingAgent,
    VerificationAgent,
)


class CasualWorkersOrchestrator:
    """Coordinates the 5-agent pipeline for Casual Workers."""

    def __init__(self) -> None:
        self.request_agent = RequestUnderstandingAgent()
        self.search_agent = JobSearchAgent()
        self.matching_agent = MatchingAgent()
        self.verification_agent = VerificationAgent()
        self.notification_agent = NotificationAgent()

    def handle_worker_query(
        self,
        query: str,
        jobs: List[Dict[str, Any]],
        worker_profile: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        intent = self.request_agent.parse(query)
        found_jobs = self.search_agent.search(jobs, intent)
        ranked_jobs = self.matching_agent.rank(found_jobs, intent, worker_profile)

        verified_jobs = []
        for job in ranked_jobs:
            check = self.verification_agent.inspect(job)
            job_copy = dict(job)
            job_copy["verified"] = check["verified"]
            job_copy["verificationFlags"] = check["flags"]
            verified_jobs.append(job_copy)

        summary_parts = []
        if intent.get("category"):
            summary_parts.append(f"Category: {intent['category']}")
        if intent.get("location"):
            summary_parts.append(f"Location: {intent['location']}")
        if intent.get("job_date"):
            summary_parts.append(f"Date: {intent['job_date']}")
        if intent.get("min_salary"):
            summary_parts.append(f"Min Salary: ₹{intent['min_salary']}/day")

        if verified_jobs:
            reply = (
                f"I found {len(verified_jobs)} matching job"
                f"{'s' if len(verified_jobs) != 1 else ''}"
                f"{' (' + ' • '.join(summary_parts) + ')' if summary_parts else ''}. "
                "Review the listings below and click Apply Now."
            )
        else:
            reply = (
                f"I understood your request"
                f"{' (' + ' • '.join(summary_parts) + ')' if summary_parts else ''}, "
                "but no listings matched all filters. Try broadening the date or location."
            )

        return {
            "reply": reply,
            "intent": intent,
            "agents": [
                {
                    "name": self.request_agent.name,
                    "status": "Completed",
                    "detail": ", ".join(summary_parts) or "General job search",
                },
                {
                    "name": self.search_agent.name,
                    "status": "Completed",
                    "detail": f"Scanned {len(jobs)} listings",
                },
                {
                    "name": self.matching_agent.name,
                    "status": "Completed",
                    "detail": f"Ranked {len(verified_jobs)} matches",
                },
                {
                    "name": self.verification_agent.name,
                    "status": "Completed",
                    "detail": "Checked payout & shift completeness",
                },
            ],
            "matches": verified_jobs,
        }

    def verify_new_listing(self, job_data: Dict[str, Any]) -> Dict[str, Any]:
        return self.verification_agent.inspect(job_data)

    def generate_alerts_for_job(
        self, job_data: Dict[str, Any], worker_profiles: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        return self.notification_agent.create_alerts(job_data, worker_profiles)
