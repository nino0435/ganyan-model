import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

from push_firestore_feed import build_free_feed, build_race_analysis_docs


def _sample_feed():
    return {
        "date": "2026-12-12",
        "generated_at": "2026-12-12T10:40:00+03:00",
        "races": [
            {
                "id": "2026-12-12_Istanbul_1",
                "city": "Istanbul",
                "no": 1,
                "post": "14:00",
                "info": "1400 m · Çim",
                "star": True,
                "live": [{"persona": "Değerci Deniz", "type": "GANYAN"}],
                "morning": [{"persona": "Rastgele Rıza", "type": "GANYAN"}],
                "result": [],
                "runners": [
                    {"n": 1, "name": "FAV", "p": 0.45, "agf": 50.0, "out": False},
                    {"n": 2, "name": "DEGER", "p": 0.20, "agf": 10.0, "out": False},
                ],
            },
            {
                "id": "2026-12-12_Istanbul_2",
                "city": "Istanbul",
                "no": 2,
                "post": "14:30",
                "info": "1600 m · Kum",
                "star": False,
                "live": [{"persona": "Favorici Fikret", "type": "GANYAN"}],
                "morning": [{"persona": "Dengeli Derya", "type": "PLASE"}],
                "result": [],
                "runners": [
                    {"n": 1, "name": "AT1", "p": 0.35, "agf": 35.0, "out": False},
                    {"n": 2, "name": "AT2", "p": 0.16, "agf": 8.0, "out": False},
                ],
            },
        ],
        "altili": [{"persona": "Altılı Ayşe", "city": "Istanbul", "legs": [[1]]}],
        "multi": [{"persona": "Kuponcu Kemal", "city": "Istanbul", "legs": [[1]]}],
        "pools": [{"id": "Istanbul|altili|1", "city": "Istanbul"}],
        "late": [],
        "karne": [{"date": "2026-12-11"}],
        "personas_karne": [{"persona": "Değerci Deniz"}],
    }


class TestPushFirestoreFeed(unittest.TestCase):
    def test_build_free_feed_strips_secret_probs_and_coupons(self):
        free = build_free_feed(_sample_feed())
        self.assertEqual(free["sample_race_id"], "2026-12-12_Istanbul_1")
        self.assertEqual(free["altili"], [])
        self.assertEqual(free["multi"], [])
        self.assertEqual(free["value_summary"]["total_count"], 2)
        self.assertEqual(free["value_summary"]["by_city"]["Istanbul"], 2)

        r1, r2 = free["races"]
        self.assertTrue(r1["is_sample"])
        self.assertEqual(r1["runners"][0]["p"], 0.45)
        self.assertTrue(all(b["persona"] != "Rastgele Rıza" for b in r1["morning"]))

        self.assertFalse(r2["is_sample"])
        self.assertFalse(r2["star"])
        self.assertEqual(r2["live"], [])
        self.assertEqual(r2["morning"], [])
        self.assertTrue(all(h["p"] is None for h in r2["runners"]))
        self.assertEqual(r2["value_count"], 1)

    def test_build_race_analysis_docs_creates_one_per_race(self):
        docs = build_race_analysis_docs(_sample_feed())
        self.assertEqual(len(docs), 2)
        rid, doc = docs[1]
        self.assertEqual(rid, "2026-12-12_Istanbul_2")
        self.assertEqual(doc["runners"][0]["p"], 0.35)
        self.assertEqual(doc["value_count"], 1)


if __name__ == "__main__":
    unittest.main()
