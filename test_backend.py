import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "backend"))

from app import app

def run_tests():
    client = app.test_client()

    print("--- 1. Testing Root & Static Assets ---")
    res = client.get("/")
    assert res.status_code == 200, f"Expected 200, got {res.status_code}"
    assert b"Student Academic Support" in res.data

    res_css = client.get("/style.css")
    assert res_css.status_code == 200

    res_img = client.get("/assets/images/attractive_hero_campus_mentorship_1795675327305.jpg")
    assert res_img.status_code == 200

    res_health = client.get("/api/health")
    assert res_health.status_code == 200
    print("Health OK:", res_health.get_json())

    print("\n--- 2. Testing /api/stats (3-Tier Breakdown & Priority Queue) ---")
    res = client.get("/api/stats")
    assert res.status_code == 200
    stats = res.get_json()
    print(
        f"Stats OK: {stats['total_enrollments']} enrollments | "
        f"High Priority: {stats['high_priority_count']} | "
        f"Watchlist: {stats['watchlist_count']} | "
        f"On Track: {stats['on_track_count']}"
    )
    assert stats["high_priority_count"] + stats["watchlist_count"] + stats["on_track_count"] == stats["total_enrollments"]
    assert len(stats["priority_queue"]) > 0

    print("\n--- 3. Testing /api/students (Tier Filter, Search, Pagination) ---")
    res = client.get("/api/students?page=1&page_size=5&tier=High%20Priority")
    assert res.status_code == 200
    data = res.get_json()
    assert len(data["records"]) == 5
    sample_student = data["records"][0]
    sample_id = sample_student["id_student"]
    sample_module = sample_student["code_module"]
    sample_pres = sample_student["code_presentation"]
    print("High Priority Sample:", sample_id, sample_module, sample_pres, sample_student["risk_tier"])

    print("\n--- 4. Testing /api/predict with Existing Student ---")
    url = f"/api/predict?id_student={sample_id}&code_module={sample_module}&code_presentation={sample_pres}"
    res = client.get(url)
    assert res.status_code == 200
    pred = res.get_json()
    print("Prediction Result:", pred["risk_status"], f"({pred['risk_probability']}%)", pred["risk_tier"])
    assert "factor_contributions" in pred

    print("\n--- 5. Testing /api/predict-custom (Slide 02 Simulator) ---")
    custom_payload = {
        "code_module": "BBB",
        "highest_education": "Lower Than A Level",
        "num_of_prev_attempts": 2,
        "studied_credits": 120,
        "early_total_clicks": 20,
        "early_active_days": 2,
        "early_resources_accessed": 4,
    }
    res = client.post("/api/predict-custom", json=custom_payload)
    assert res.status_code == 200
    custom_pred = res.get_json()
    print("Simulator Result:", custom_pred["risk_tier"], f"({custom_pred['risk_probability']}%)")
    assert len(custom_pred["factor_contributions"]) == 4

    print("\n--- 6. Testing /api/analytics ---")
    res = client.get("/api/analytics")
    assert res.status_code == 200
    analytics = res.get_json()
    print(f"Analytics OK: {len(analytics['modules'])} modules, {len(analytics['engagement_trend'])} engagement buckets")

    print("\n--- 7. Testing /api/students/export.csv & /api/walkthrough ---")
    res_csv = client.get("/api/students/export.csv")
    assert res_csv.status_code == 200
    assert b"Student ID,Student Name,Module" in res_csv.data
    print("CSV Export OK")

    res_wt = client.post("/api/walkthrough", json={
        "facultyName": "Dr. Test Faculty",
        "email": "test.faculty@university.edu",
        "department": "Computer Science",
    })
    assert res_wt.status_code == 201
    print("Walkthrough Request OK")

    print("\n--- 8. Testing /api/interventions (Create & Resolve) ---")
    res = client.post("/api/interventions", json={
        "student_id": sample_id,
        "advisor": "Prof. Test",
        "action_type": "1-on-1 Mentoring",
        "notes": "Test intervention check-in.",
    })
    assert res.status_code == 201
    intv_id = res.get_json()["intervention"]["id"]
    res_res = client.post(f"/api/interventions/{intv_id}/resolve")
    assert res_res.status_code == 200
    print("Interventions OK")

    print("\n--- 9. Testing /api/login & /api/logout ---")
    res_bad = client.post("/api/login", json={
        "email": "advisor@brightpath.edu",
        "password": "wrongpassword",
    })
    assert res_bad.status_code == 401
    res_ok = client.post("/api/login", json={
        "email": "advisor@brightpath.edu",
        "password": "brightpath2026",
        "role": "Faculty Advisor",
    })
    assert res_ok.status_code == 200
    auth_data = res_ok.get_json()
    assert auth_data["authenticated"] is True
    assert auth_data["user"]["name"] == "Prof. Kavitha Rao"
    res_out = client.post("/api/logout")
    assert res_out.status_code == 200
    print("Authentication OK")

    print("\n===============================")
    print("ALL BACKEND TESTS PASSED (9/9)!")
    print("===============================")

if __name__ == "__main__":
    run_tests()
