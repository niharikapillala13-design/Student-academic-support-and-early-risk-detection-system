import hashlib
import hmac
import secrets
from flask import Flask, request, jsonify, send_from_directory, Response as FlaskResponse
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np
import json
import os
import io
import csv
from datetime import datetime

# =====================================================================
# 1. PATHS & INITIALIZATION
# =====================================================================
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")
MODEL_PATH = os.path.join(BASE_DIR, "student_risk_model.pkl")
DATA_PATH = os.path.join(BASE_DIR, "StudentCourseFeatures.csv")
INTERVENTIONS_FILE = os.path.join(BASE_DIR, "backend", "interventions.json")
WALKTHROUGHS_FILE = os.path.join(BASE_DIR, "backend", "walkthroughs.json")
CUSTOM_STUDENTS_FILE = os.path.join(BASE_DIR, "backend", "custom_students.json")

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
CORS(app)

print(f"Loading trained Random Forest pipeline from: {MODEL_PATH}")
model = joblib.load(MODEL_PATH)
print("Model loaded successfully.")

print(f"Loading student dataset from: {DATA_PATH}")
student_data = pd.read_csv(DATA_PATH)
print(f"Dataset loaded: {student_data.shape[0]} rows.")

# Ensure numeric ID and string formatting
student_data["id_student_num"] = pd.to_numeric(student_data["id_student"], errors="coerce")
student_data["id_student_str"] = student_data["id_student_num"].apply(
    lambda x: str(int(x)) if pd.notnull(x) else "N/A"
)
student_data["is_custom"] = False
student_data["student_name"] = student_data["id_student_str"].apply(lambda s: f"Student #{s}")

# Batch score entire dataset once on startup for fast 3-tier cohort triage
def determine_tier(prob_pct: float) -> str:
    if prob_pct >= 70.0:
        return "High Priority"
    if prob_pct >= 45.0:
        return "Watchlist"
    return "On Track"

def compute_primary_signal(row: dict) -> str:
    clicks = float(row.get("early_total_clicks", 0) or 0)
    days = float(row.get("early_active_days", 0) or 0)
    attempts = float(row.get("num_of_prev_attempts", 0) or 0)
    resources = float(row.get("early_resources_accessed", 0) or 0)
    credits = float(row.get("studied_credits", 60) or 60)

    if days <= 5:
        return "Very low early active days in VLE"
    if clicks < 80:
        return "Low portal click engagement drop"
    if attempts > 0:
        return f"Prior course repeat history ({int(attempts)} prev)"
    if resources < 10:
        return "Minimal course resource access"
    if credits >= 120:
        return f"Heavy credit workload ({int(credits)} credits)"
    return "Consistent early engagement rhythm"

def compute_factor_contributions(row: dict) -> list:
    clicks = float(row.get("early_total_clicks", 0) or 0)
    days = float(row.get("early_active_days", 0) or 0)
    attempts = float(row.get("num_of_prev_attempts", 0) or 0)
    credits = float(row.get("studied_credits", 60) or 60)
    resources = float(row.get("early_resources_accessed", 0) or 0)

    days_pts = round(max(0.0, (20.0 - min(20.0, days)) * 1.8))
    clicks_pts = round(max(0.0, (350.0 - min(350.0, clicks)) / 12.0))
    attempts_pts = round(min(25.0, attempts * 11.0))
    workload_pts = round(max(0.0, (credits - 60.0) / 8.0) + max(0.0, (15.0 - min(15.0, resources)) * 1.1))

    return [
        {"label": "Low Active Days", "pts": int(days_pts), "max": 36, "color": "#0F6B5D"},
        {"label": "VLE Click Gap", "pts": int(clicks_pts), "max": 30, "color": "#C2410C"},
        {"label": "Previous Attempts", "pts": int(attempts_pts), "max": 25, "color": "#D97706"},
        {"label": "Credit & Resource Load", "pts": int(workload_pts), "max": 30, "color": "#2B7A78"},
    ]

def generate_recommendations(risk_prob: float, row: dict) -> list:
    recs = []
    clicks = float(row.get("early_total_clicks", 0) or 0)
    days = float(row.get("early_active_days", 0) or 0)
    attempts = float(row.get("num_of_prev_attempts", 0) or 0)
    credits = float(row.get("studied_credits", 0) or 0)

    if risk_prob >= 70:
        recs.append("Schedule a 15-minute 1-on-1 faculty mentoring session within 48 hours and build a 2-week recovery plan.")
    elif risk_prob >= 45:
        recs.append("Send a warm advisor check-in message and offer lab tutoring or assignment milestone reminders.")
    else:
        recs.append("Continue standard bi-weekly advisor check-ins and peer study prompts.")

    if clicks < 100 or days < 10:
        recs.append("Digital Learning (VLE) onboarding: guide student through core module resources and weekly study rhythm.")
    if attempts > 0:
        recs.append("Prior attempt support: pair student with subject-matter peer tutoring for early unit mastery.")
    if credits >= 120:
        recs.append("Heavy study workload: review enrolled credit balance and establish structured weekly milestones.")

    return recs

print("Pre-scoring cohort risk probabilities...")
X_all = student_data.drop(
    columns=["id_student", "id_student_num", "id_student_str", "final_result", "at_risk", "is_custom", "student_name"],
    errors="ignore"
)
risk_idx_global = list(model.classes_).index(1) if 1 in model.classes_ else 1
all_probs = model.predict_proba(X_all)[:, risk_idx_global] * 100.0
student_data["risk_probability"] = np.round(all_probs, 2)
student_data["risk_score"] = np.round(all_probs).astype(int)
student_data["risk_tier"] = [determine_tier(p) for p in student_data["risk_probability"]]

# Vectorized primary signal derivation for speed
def assign_signals(df: pd.DataFrame) -> list:
    days = df["early_active_days"].fillna(0).values
    clicks = df["early_total_clicks"].fillna(0).values
    attempts = df["num_of_prev_attempts"].fillna(0).values
    resources = df["early_resources_accessed"].fillna(0).values
    credits = df["studied_credits"].fillna(60).values
    signals = []
    for d, c, a, r, cr in zip(days, clicks, attempts, resources, credits):
        if d <= 5:
            signals.append("Very low early active days in VLE")
        elif c < 80:
            signals.append("Low portal click engagement drop")
        elif a > 0:
            signals.append(f"Prior course repeat history ({int(a)} prev)")
        elif r < 10:
            signals.append("Minimal course resource access")
        elif cr >= 120:
            signals.append(f"Heavy credit workload ({int(cr)} credits)")
        else:
            signals.append("Consistent early engagement rhythm")
    return signals

student_data["primary_signal"] = assign_signals(student_data)
print("Cohort risk tiers ready:", student_data["risk_tier"].value_counts().to_dict())

# =====================================================================
# JSON PERSISTENCE HELPERS
# =====================================================================
def load_json_list(filepath: str) -> list:
    if os.path.exists(filepath):
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                data = json.load(f)
                return data if isinstance(data, list) else []
        except Exception:
            return []
    return []

def save_json_list(filepath: str, data: list) -> None:
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

def load_interventions() -> list:
    return load_json_list(INTERVENTIONS_FILE)

def save_interventions(data: list) -> None:
    save_json_list(INTERVENTIONS_FILE, data)

def get_combined_cohort() -> pd.DataFrame:
    custom = load_json_list(CUSTOM_STUDENTS_FILE)
    if not custom:
        return student_data
    custom_df = pd.DataFrame(custom)
    return pd.concat([custom_df, student_data], ignore_index=True)

def build_student_payload(row: dict, notes_by_student: dict = None) -> dict:
    sid = str(row.get("id_student_str") or row.get("id_student", "N/A"))
    if sid.endswith(".0"):
        sid = sid[:-2]
    risk_prob = float(row.get("risk_probability", 0) or 0)
    risk_score = int(round(risk_prob))
    tier = row.get("risk_tier") or determine_tier(risk_prob)
    notes = (notes_by_student or {}).get(sid, [])

    return {
        "id_student": sid,
        "student_name": row.get("student_name") or f"Student #{sid}",
        "code_module": str(row.get("code_module", "AAA")),
        "code_presentation": str(row.get("code_presentation", "2013J")),
        "gender": str(row.get("gender", "M")),
        "region": str(row.get("region", "East Anglian Region")),
        "highest_education": str(row.get("highest_education", "A Level or Equivalent")),
        "age_band": str(row.get("age_band", "0-35")),
        "imd_band": str(row.get("imd_band", "50-60%")),
        "disability": str(row.get("disability", "N")),
        "studied_credits": float(row.get("studied_credits", 60) or 60),
        "num_of_prev_attempts": int(row.get("num_of_prev_attempts", 0) or 0),
        "early_total_clicks": float(row.get("early_total_clicks", 0) or 0),
        "early_active_days": float(row.get("early_active_days", 0) or 0),
        "early_resources_accessed": float(row.get("early_resources_accessed", 0) or 0),
        "at_risk": int(row.get("at_risk", 1 if risk_prob >= 50 else 0)),
        "risk_probability": round(risk_prob, 2),
        "risk_score": risk_score,
        "risk_tier": tier,
        "risk_label": "At Risk" if risk_prob >= 50 else "Safe",
        "primary_signal": row.get("primary_signal") or compute_primary_signal(row),
        "is_custom": bool(row.get("is_custom", False)),
        "notes_count": len(notes),
        "notes": notes,
    }

# =====================================================================
# 2. SYSTEM HEALTH & FRONTEND SERVING
# =====================================================================
@app.route("/", methods=["GET"])
def home():
    index_path = os.path.join(FRONTEND_DIR, "index.html")
    if os.path.exists(index_path):
        return send_from_directory(FRONTEND_DIR, "index.html")
    return jsonify({
        "status": "online",
        "service": "Student Academic Support & Early Risk Detection API",
        "version": "2.1.0",
        "records_loaded": int(len(student_data)),
        "model_loaded": True
    })

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "online",
        "service": "Student Academic Support & Early Risk Detection API",
        "version": "2.1.0",
        "records_loaded": int(len(student_data)),
        "model_loaded": True
    })

# =====================================================================
# 3. DASHBOARD KPI METRICS & CHECK-IN QUEUE
# =====================================================================
@app.route("/api/stats", methods=["GET"])
def get_stats():
    try:
        df = get_combined_cohort()
        total_records = int(len(df))
        unique_students = int(df["id_student_str"].nunique())

        at_risk_count = int((df["at_risk"] == 1).sum())
        safe_count = int((df["at_risk"] == 0).sum())
        risk_percentage = round((at_risk_count / total_records) * 100, 2) if total_records > 0 else 0.0

        high_priority_count = int((df["risk_tier"] == "High Priority").sum())
        watchlist_count = int((df["risk_tier"] == "Watchlist").sum())
        on_track_count = int((df["risk_tier"] == "On Track").sum())

        at_risk_df = df[df["at_risk"] == 1]
        safe_df = df[df["at_risk"] == 0]

        avg_clicks_risk = round(float(at_risk_df["early_total_clicks"].mean()), 1)
        avg_clicks_safe = round(float(safe_df["early_total_clicks"].mean()), 1)
        avg_days_risk = round(float(at_risk_df["early_active_days"].mean()), 1)
        avg_days_safe = round(float(safe_df["early_active_days"].mean()), 1)
        avg_active_days_all = round(float(df["early_active_days"].mean()), 1)
        avg_engagement_pct = min(99, max(10, round((avg_active_days_all / 25.0) * 100)))

        modules = sorted(df["code_module"].dropna().unique().tolist())
        presentations = sorted(df["code_presentation"].dropna().unique().tolist())

        interventions = load_interventions()
        total_interventions = len(interventions)
        active_interventions = sum(1 for i in interventions if i.get("status") == "Active")
        resolved_interventions = sum(1 for i in interventions if i.get("status") == "Resolved")

        # Top priority queue (mix of High Priority & Watchlist)
        hp_sample = df[df["risk_tier"] == "High Priority"].sort_values("risk_probability", ascending=False).head(3)
        wl_sample = df[df["risk_tier"] == "Watchlist"].sort_values("risk_probability", ascending=False).head(2)
        queue_df = pd.concat([hp_sample, wl_sample])
        priority_queue = [build_student_payload(r) for r in queue_df.to_dict(orient="records")]

        return jsonify({
            "total_enrollments": total_records,
            "unique_students": unique_students,
            "at_risk_count": at_risk_count,
            "safe_count": safe_count,
            "risk_percentage": risk_percentage,
            "high_priority_count": high_priority_count,
            "watchlist_count": watchlist_count,
            "on_track_count": on_track_count,
            "avg_active_days": avg_active_days_all,
            "avg_engagement_pct": avg_engagement_pct,
            "modules": modules,
            "presentations": presentations,
            "avg_engagement": {
                "at_risk": {
                    "early_total_clicks": avg_clicks_risk,
                    "early_active_days": avg_days_risk
                },
                "safe": {
                    "early_total_clicks": avg_clicks_safe,
                    "early_active_days": avg_days_safe
                }
            },
            "interventions_summary": {
                "total": total_interventions,
                "active": active_interventions,
                "resolved": resolved_interventions
            },
            "priority_queue": priority_queue
        })
    except Exception as error:
        return jsonify({"error": str(error)}), 500

# =====================================================================
# 4. STUDENT RECORDS DIRECTORY (SEARCH, FILTER, PAGINATION, ADD, CSV)
# =====================================================================
@app.route("/students", methods=["GET"])
@app.route("/api/students", methods=["GET", "POST"])
def students_endpoint():
    if request.method == "POST":
        try:
            body = request.get_json(force=True) or {}
            name = str(body.get("name", "")).strip()
            module = str(body.get("code_module", "AAA")).strip() or "AAA"
            presentation = str(body.get("code_presentation", "2013J")).strip() or "2013J"
            highest_education = str(body.get("highest_education", "A Level or Equivalent")).strip()
            studied_credits = float(body.get("studied_credits", 60))
            num_of_prev_attempts = float(body.get("num_of_prev_attempts", 0))
            early_total_clicks = float(body.get("early_total_clicks", 120))
            early_active_days = float(body.get("early_active_days", 12))
            early_resources_accessed = float(body.get("early_resources_accessed", 15))
            gender = str(body.get("gender", "M"))
            region = str(body.get("region", "East Anglian Region"))
            imd_band = str(body.get("imd_band", "50-60%"))
            age_band = str(body.get("age_band", "0-35"))
            disability = str(body.get("disability", "N"))

            if len(name) < 2:
                return jsonify({"error": "Student name must be at least 2 characters."}), 400

            feature_row = {
                "code_module": module,
                "code_presentation": presentation,
                "gender": gender,
                "region": region,
                "highest_education": highest_education,
                "imd_band": imd_band,
                "age_band": age_band,
                "num_of_prev_attempts": num_of_prev_attempts,
                "studied_credits": studied_credits,
                "disability": disability,
                "early_total_clicks": early_total_clicks,
                "early_active_days": early_active_days,
                "early_resources_accessed": early_resources_accessed,
            }

            X_new = pd.DataFrame([feature_row])
            prob = float(model.predict_proba(X_new)[0][risk_idx_global] * 100.0)
            pred = int(model.predict(X_new)[0])
            tier = determine_tier(prob)
            new_id = str(int(900000 + (datetime.now().timestamp() % 90000)))

            record = {
                **feature_row,
                "id_student": float(new_id),
                "id_student_num": float(new_id),
                "id_student_str": new_id,
                "student_name": name,
                "final_result": "Fail" if pred == 1 else "Pass",
                "at_risk": pred,
                "risk_probability": round(prob, 2),
                "risk_score": int(round(prob)),
                "risk_tier": tier,
                "primary_signal": compute_primary_signal(feature_row),
                "is_custom": True,
            }

            custom_list = load_json_list(CUSTOM_STUDENTS_FILE)
            custom_list.insert(0, record)
            save_json_list(CUSTOM_STUDENTS_FILE, custom_list)

            return jsonify({"student": build_student_payload(record)}), 201
        except Exception as error:
            return jsonify({"error": str(error)}), 400

    # GET directory
    try:
        df_filtered = get_combined_cohort()
        search = request.args.get("search", "").strip()
        module = request.args.get("module", "").strip()
        presentation = request.args.get("presentation", "").strip()
        risk_filter = request.args.get("risk_status", "").strip()
        tier_filter = request.args.get("tier", "").strip()
        sort_by = request.args.get("sort_by", "risk_score").strip()
        page = max(1, int(request.args.get("page", 1)))
        page_size = min(100, max(5, int(request.args.get("page_size", 12))))

        if search:
            df_filtered = df_filtered[
                df_filtered["id_student_str"].str.contains(search, case=False, na=False) |
                df_filtered["student_name"].astype(str).str.contains(search, case=False, na=False) |
                df_filtered["code_module"].astype(str).str.contains(search, case=False, na=False)
            ]

        if module and module != "All":
            df_filtered = df_filtered[df_filtered["code_module"] == module]

        if presentation and presentation != "All":
            df_filtered = df_filtered[df_filtered["code_presentation"] == presentation]

        if tier_filter and tier_filter != "All":
            df_filtered = df_filtered[df_filtered["risk_tier"] == tier_filter]
        elif risk_filter in ["1", "At Risk", "at_risk"]:
            df_filtered = df_filtered[df_filtered["at_risk"] == 1]
        elif risk_filter in ["0", "Safe", "safe"]:
            df_filtered = df_filtered[df_filtered["at_risk"] == 0]

        if sort_by == "risk_score":
            df_filtered = df_filtered.sort_values(
                by=["is_custom", "risk_probability"], ascending=[False, False]
            )
        elif sort_by == "clicks":
            df_filtered = df_filtered.sort_values(by="early_total_clicks", ascending=True)

        total_records = len(df_filtered)
        total_pages = max(1, int(np.ceil(total_records / page_size)))
        start_idx = (page - 1) * page_size
        end_idx = start_idx + page_size

        interventions = load_interventions()
        notes_map = {}
        for item in interventions:
            sid = str(item.get("student_id", ""))
            notes_map.setdefault(sid, []).append(item)

        slice_rows = df_filtered.iloc[start_idx:end_idx].to_dict(orient="records")
        records = [build_student_payload(r, notes_map) for r in slice_rows]

        return jsonify({
            "records": records,
            "total_records": total_records,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages
        })
    except Exception as error:
        return jsonify({"error": str(error)}), 400

@app.route("/api/students/export.csv", methods=["GET"])
def export_students_csv():
    try:
        df = get_combined_cohort()
        tier = request.args.get("tier", "All").strip()
        module = request.args.get("module", "All").strip()
        if tier and tier != "All":
            df = df[df["risk_tier"] == tier]
        if module and module != "All":
            df = df[df["code_module"] == module]

        df = df.sort_values(by="risk_probability", ascending=False).head(500)

        def safe_csv(val):
            s = str(val)
            if s and s[0] in ("=", "+", "-", "@", "\t", "\r"):
                s = "'" + s
            return s

        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "Student ID", "Student Name", "Module", "Presentation", "Education",
            "Credits", "Prev Attempts", "Early Clicks", "Active Days",
            "Risk Probability %", "Risk Tier", "Primary Signal"
        ])
        for r in df.to_dict(orient="records"):
            writer.writerow([
                safe_csv(r.get("id_student_str")),
                safe_csv(r.get("student_name")),
                safe_csv(r.get("code_module")),
                safe_csv(r.get("code_presentation")),
                safe_csv(r.get("highest_education")),
                r.get("studied_credits"),
                r.get("num_of_prev_attempts"),
                r.get("early_total_clicks"),
                r.get("early_active_days"),
                r.get("risk_probability"),
                safe_csv(r.get("risk_tier")),
                safe_csv(r.get("primary_signal"))
            ])

        return FlaskResponse(
            output.getvalue(),
            mimetype="text/csv; charset=utf-8",
            headers={"Content-Disposition": 'attachment; filename="student-academic-support-cohort.csv"'}
        )
    except Exception as error:
        return jsonify({"error": str(error)}), 500

# =====================================================================
# 5. PREDICT RISK FOR EXISTING STUDENT
# =====================================================================
@app.route("/predict", methods=["GET", "POST"])
@app.route("/api/predict", methods=["GET", "POST"])
def predict():
    try:
        if request.method == "POST" and request.is_json:
            data = request.get_json()
            student_id = data.get("id_student")
            module = data.get("code_module")
            presentation = data.get("code_presentation")
        else:
            student_id = request.args.get("id_student")
            module = request.args.get("code_module")
            presentation = request.args.get("code_presentation")

        if not student_id:
            return jsonify({"error": "Please provide id_student."}), 400

        try:
            student_id_num = float(student_id)
        except ValueError:
            return jsonify({"error": "Invalid student ID format."}), 400

        df_all = get_combined_cohort()
        if module and presentation:
            mask = (
                (df_all["id_student_num"] == student_id_num) &
                (df_all["code_module"].astype(str).str.strip() == str(module).strip()) &
                (df_all["code_presentation"].astype(str).str.strip() == str(presentation).strip())
            )
            selected_student = df_all[mask]
        else:
            selected_student = pd.DataFrame()

        if selected_student.empty:
            selected_student = df_all[df_all["id_student_num"] == student_id_num]
            if selected_student.empty:
                return jsonify({"error": "Student record not found in system."}), 404
            selected_student = selected_student.iloc[0:1]
            module = selected_student["code_module"].values[0]
            presentation = selected_student["code_presentation"].values[0]

        row = selected_student.iloc[0].to_dict()
        X = selected_student.drop(
            columns=["id_student", "id_student_num", "id_student_str", "final_result", "at_risk", "is_custom", "student_name", "risk_probability", "risk_score", "risk_tier", "primary_signal"],
            errors="ignore"
        )

        prediction = int(model.predict(X)[0])
        probabilities = model.predict_proba(X)[0]
        risk_probability = float(probabilities[risk_idx_global] * 100.0)
        risk_tier = determine_tier(risk_probability)
        risk_badge = "danger" if risk_tier == "High Priority" else ("warning" if risk_tier == "Watchlist" else "success")

        recommendations = generate_recommendations(risk_probability, row)
        factor_contributions = compute_factor_contributions(row)

        interventions = [i for i in load_interventions() if str(i.get("student_id")) == str(int(student_id_num))]

        return jsonify({
            "student_id": str(int(student_id_num)),
            "student_name": row.get("student_name") or f"Student #{int(student_id_num)}",
            "module": str(module),
            "presentation": str(presentation),
            "prediction": prediction,
            "risk_status": "At Risk" if prediction == 1 else "Not At Risk",
            "risk_probability": round(risk_probability, 2),
            "risk_score": int(round(risk_probability)),
            "risk_tier": risk_tier,
            "risk_badge": risk_badge,
            "primary_driver": compute_primary_signal(row),
            "factor_contributions": factor_contributions,
            "profile": build_student_payload(row),
            "recommendations": recommendations,
            "notes": interventions
        })
    except Exception as error:
        return jsonify({"error": str(error)}), 400

# =====================================================================
# 6. WHAT-IF RISK SIMULATOR (CUSTOM STUDENT SCENARIO)
# =====================================================================
@app.route("/api/predict-custom", methods=["POST"])
def predict_custom():
    try:
        body = request.get_json(force=True)
        if not body:
            return jsonify({"error": "No input payload provided"}), 400

        custom_row = {
            "code_module": str(body.get("code_module", "BBB")),
            "code_presentation": str(body.get("code_presentation", "2013J")),
            "gender": str(body.get("gender", "M")),
            "region": str(body.get("region", "East Anglian Region")),
            "highest_education": str(body.get("highest_education", "A Level or Equivalent")),
            "imd_band": str(body.get("imd_band", "50-60%")),
            "age_band": str(body.get("age_band", "0-35")),
            "num_of_prev_attempts": float(body.get("num_of_prev_attempts", 0)),
            "studied_credits": float(body.get("studied_credits", 60)),
            "disability": str(body.get("disability", "N")),
            "early_total_clicks": float(body.get("early_total_clicks", 120)),
            "early_active_days": float(body.get("early_active_days", 14)),
            "early_resources_accessed": float(body.get("early_resources_accessed", 18))
        }

        X_custom = pd.DataFrame([custom_row])
        prediction = int(model.predict(X_custom)[0])
        probabilities = model.predict_proba(X_custom)[0]
        risk_probability = float(probabilities[risk_idx_global] * 100.0)
        risk_tier = determine_tier(risk_probability)
        risk_badge = "danger" if risk_tier == "High Priority" else ("warning" if risk_tier == "Watchlist" else "success")

        recommendations = generate_recommendations(risk_probability, custom_row)
        factor_contributions = compute_factor_contributions(custom_row)

        return jsonify({
            "prediction": prediction,
            "risk_status": "At Risk" if prediction == 1 else "Not At Risk",
            "risk_probability": round(risk_probability, 2),
            "risk_score": int(round(risk_probability)),
            "risk_tier": risk_tier,
            "risk_badge": risk_badge,
            "primary_driver": compute_primary_signal(custom_row),
            "recommended_action": recommendations[0],
            "factor_contributions": factor_contributions,
            "inputs": custom_row,
            "recommendations": recommendations
        })
    except Exception as error:
        return jsonify({"error": str(error)}), 400

# =====================================================================
# 7. ANALYTICS & INSIGHTS API
# =====================================================================
@app.route("/api/analytics", methods=["GET"])
def get_analytics():
    try:
        df = student_data.copy()

        # 1. Module-wise breakdown & retention rates
        module_groups = df.groupby("code_module").agg(
            total=("at_risk", "count"),
            at_risk=("at_risk", lambda x: int((x == 1).sum())),
            avg_clicks=("early_total_clicks", "mean"),
            avg_days=("early_active_days", "mean")
        ).reset_index()
        module_groups["safe"] = module_groups["total"] - module_groups["at_risk"]
        module_groups["risk_rate"] = (module_groups["at_risk"] / module_groups["total"] * 100).round(1)
        module_groups["retention_rate"] = (100 - module_groups["risk_rate"]).round(1)
        module_groups["avg_clicks"] = module_groups["avg_clicks"].round(1)
        module_groups["avg_days"] = module_groups["avg_days"].round(1)

        # 2. Education-level risk breakdown
        edu_groups = df.groupby("highest_education").agg(
            total=("at_risk", "count"),
            at_risk=("at_risk", lambda x: int((x == 1).sum()))
        ).reset_index()
        edu_groups["risk_rate"] = (edu_groups["at_risk"] / edu_groups["total"] * 100).round(1)

        # 3. Active days signal buckets
        bins = [-1, 3, 7, 12, 18, 25, 100]
        labels = ["0-3d", "4-7d", "8-12d", "13-18d", "19-25d", "26+d"]
        df["days_bucket"] = pd.cut(df["early_active_days"], bins=bins, labels=labels)
        engagement_trend = df.groupby("days_bucket", observed=False).agg(
            total=("at_risk", "count"),
            at_risk=("at_risk", lambda x: int((x == 1).sum())),
            avg_clicks=("early_total_clicks", "mean")
        ).reset_index()
        engagement_trend["days_bucket"] = engagement_trend["days_bucket"].astype(str)
        engagement_trend["risk_rate"] = (engagement_trend["at_risk"] / engagement_trend["total"] * 100).round(1)
        engagement_trend["retention_rate"] = (100 - engagement_trend["risk_rate"]).round(1)
        engagement_trend["avg_clicks"] = engagement_trend["avg_clicks"].fillna(0).round(0)

        return jsonify({
            "modules": module_groups.to_dict(orient="records"),
            "education": edu_groups.to_dict(orient="records"),
            "engagement_trend": engagement_trend.to_dict(orient="records")
        })
    except Exception as error:
        return jsonify({"error": str(error)}), 500

# =====================================================================
# 8. ACADEMIC ADVISOR INTERVENTIONS & WALKTHROUGHS
# =====================================================================
@app.route("/api/interventions", methods=["GET", "POST"])
def interventions_endpoint():
    try:
        if request.method == "POST":
            payload = request.get_json(force=True)
            student_id = str(payload.get("student_id", "")).strip()
            advisor = str(payload.get("advisor", "Academic Advisor")).strip() or "Academic Advisor"
            action_type = str(payload.get("action_type", "1-on-1 Advising Check-In")).strip()
            notes = str(payload.get("notes", "")).strip()

            if not student_id or not notes:
                return jsonify({"error": "Student ID and Intervention Notes are required."}), 400

            interventions = load_interventions()
            new_item = {
                "id": f"intv-{int(datetime.now().timestamp() * 1000)}",
                "student_id": student_id,
                "advisor": advisor,
                "action_type": action_type,
                "notes": notes,
                "date": datetime.now().strftime("%b %d, %Y"),
                "status": "Active"
            }
            interventions.insert(0, new_item)
            save_interventions(interventions)
            return jsonify({"success": True, "intervention": new_item}), 201
        else:
            student_id = request.args.get("student_id", "").strip()
            interventions = load_interventions()
            if student_id:
                interventions = [i for i in interventions if str(i.get("student_id")) == student_id]
            return jsonify({"interventions": interventions})
    except Exception as error:
        return jsonify({"error": str(error)}), 400

@app.route("/api/interventions/<intervention_id>/resolve", methods=["POST"])
def resolve_intervention(intervention_id):
    try:
        interventions = load_interventions()
        found = False
        for item in interventions:
            if item.get("id") == intervention_id:
                item["status"] = "Resolved"
                item["resolved_at"] = datetime.now().strftime("%b %d, %Y")
                found = True
                break
        if not found:
            return jsonify({"error": "Intervention record not found."}), 404

        save_interventions(interventions)
        return jsonify({"success": True})
    except Exception as error:
        return jsonify({"error": str(error)}), 400

@app.route("/api/walkthrough", methods=["GET", "POST"])
def walkthrough_endpoint():
    try:
        if request.method == "POST":
            body = request.get_json(force=True) or {}
            faculty_name = str(body.get("facultyName", "")).strip()
            email = str(body.get("email", "")).strip()
            department = str(body.get("department", "Computer Science")).strip()

            if len(faculty_name) < 2:
                return jsonify({"error": "Please enter your full name."}), 400
            if "@" not in email or "." not in email:
                return jsonify({"error": "Please enter a valid institutional email address."}), 400

            items = load_json_list(WALKTHROUGHS_FILE)
            entry = {
                "id": f"REQ-{int(datetime.now().timestamp() * 1000)}",
                "facultyName": faculty_name,
                "email": email,
                "department": department,
                "createdAt": datetime.now().isoformat()
            }
            items.insert(0, entry)
            save_json_list(WALKTHROUGHS_FILE, items)
            return jsonify({"request": entry}), 201
        else:
            return jsonify({"requests": load_json_list(WALKTHROUGHS_FILE)})
    except Exception as error:
        return jsonify({"error": str(error)}), 400

# =====================================================================
# 8B. FACULTY PORTAL AUTHENTICATION
# =====================================================================
FACULTY_ACCOUNTS = {
    "advisor@brightpath.edu": {
        "name": "Prof. Kavitha Rao",
        "role": "Faculty Advisor",
        "department": "Computer Science",
        "password_hash": hashlib.sha256(b"brightpath2026").hexdigest(),
    },
    "faculty@brightpath.edu": {
        "name": "Dr. David Chen",
        "role": "Academic Mentor",
        "department": "Mechanical Eng.",
        "password_hash": hashlib.sha256(b"faculty2026").hexdigest(),
    },
    "head@brightpath.edu": {
        "name": "Dr. Lakshmi Narayana",
        "role": "Department Head",
        "department": "Academic Retention Office",
        "password_hash": hashlib.sha256(b"campus2026").hexdigest(),
    },
}

@app.route("/api/login", methods=["POST"])
def faculty_login():
    try:
        body = request.get_json(force=True) or {}
        email = str(body.get("email", "")).strip().lower()
        password = str(body.get("password", ""))
        selected_role = str(body.get("role", "")).strip()

        if not email or not password:
            return jsonify({"error": "Please enter both institutional email and password."}), 400

        account = FACULTY_ACCOUNTS.get(email)
        if not account:
            return jsonify({"error": "Invalid institutional email or password."}), 401

        entered_hash = hashlib.sha256(password.encode("utf-8")).hexdigest()
        if not hmac.compare_digest(entered_hash, account["password_hash"]):
            return jsonify({"error": "Invalid institutional email or password."}), 401

        return jsonify({
            "authenticated": True,
            "token": secrets.token_hex(16),
            "user": {
                "email": email,
                "name": account["name"],
                "role": selected_role or account["role"],
                "department": account["department"],
            }
        })
    except Exception as error:
        return jsonify({"error": str(error)}), 400

@app.route("/api/logout", methods=["POST"])
def faculty_logout():
    return jsonify({"authenticated": False, "message": "Signed out cleanly."})

# =====================================================================
# 9. STATIC PROXY FALLBACK FOR FRONTEND ASSETS
# =====================================================================
@app.route("/<path:path>", methods=["GET"])
def static_proxy(path):
    file_path = os.path.join(FRONTEND_DIR, path)
    if os.path.isfile(file_path):
        return send_from_directory(FRONTEND_DIR, path)
    return jsonify({"error": "Resource not found"}), 404

# =====================================================================
# 10. RUN SERVER
# =====================================================================
if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=False
    )
