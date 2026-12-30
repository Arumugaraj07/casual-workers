import unittest
from datetime import date

from ai_agents.orchestrator import CasualWorkersOrchestrator


class TestMultiAgentPipeline(unittest.TestCase):
    def setUp(self):
        self.orchestrator = CasualWorkersOrchestrator()
        self.sample_jobs = [
            {
                "id": 1,
                "title": "Wedding Catering Server & Buffet Helper",
                "employer": "Meenakshi Grand Catering",
                "category": "Catering",
                "location": "Madurai",
                "salary": 900,
                "workingHours": "7:00 AM - 3:00 PM",
                "jobDate": date.today().isoformat(),
                "description": "Assist with morning breakfast and afternoon wedding lunch buffet setup in Madurai.",
            },
            {
                "id": 2,
                "title": "Hotel Housekeeping Staff",
                "employer": "Vaigai Heritage Residency",
                "category": "Housekeeping",
                "location": "Madurai",
                "salary": 750,
                "workingHours": "8:00 AM - 4:00 PM",
                "jobDate": date.today().isoformat(),
                "description": "Room cleaning and lobby sanitization near Periyar Bus Stand, Madurai.",
            },
        ]

    def test_catering_madurai_today_query(self):
        res = self.orchestrator.handle_worker_query(
            "I need a catering job today in Madurai.", self.sample_jobs
        )
        self.assertEqual(res["intent"]["category"], "Catering")
        self.assertEqual(res["intent"]["location"], "Madurai")
        self.assertEqual(len(res["matches"]), 1)
        self.assertEqual(res["matches"][0]["id"], 1)

    def test_housekeeping_madurai_today_query(self):
        res = self.orchestrator.handle_worker_query(
            "I need a housekeeping job today near Madurai.", self.sample_jobs
        )
        self.assertEqual(res["intent"]["category"], "Housekeeping")
        self.assertEqual(len(res["matches"]), 1)
        self.assertEqual(res["matches"][0]["id"], 2)

    def test_verification_agent_flags_incomplete_listing(self):
        bad_job = {
            "title": "Job",
            "salary": 100,
            "workingHours": "",
            "description": "Pay registration fee first.",
        }
        check = self.orchestrator.verify_new_listing(bad_job)
        self.assertFalse(check["verified"])
        self.assertGreaterEqual(len(check["flags"]), 4)


if __name__ == "__main__":
    unittest.main()
