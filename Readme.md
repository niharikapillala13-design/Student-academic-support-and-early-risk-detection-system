# Student Academic Support and Early Risk Detection System

An end-to-end Machine Learning and Web-based Decision Support System designed to identify students at academic risk in the earliest weeks of a course presentation and deliver targeted academic interventions to improve retention and student success.

---

## 📌 Table of Contents
- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Machine Learning Pipeline](#machine-learning-pipeline)
- [Backend REST API](#backend-rest-api)
- [Frontend User Interface](#frontend-user-interface)
- [Project Structure](#project-structure)
- [Installation & How to Run](#installation--how-to-run)
- [Evaluation & Results](#evaluation--results)

---

## 📖 Project Overview

Higher education institutions face significant challenges with early course dropout and student academic failure. Most traditional risk assessments happen too late—after midterms or final exams. 

This project solves this by analyzing early student interaction patterns with the Virtual Learning Environment (VLE), course module demographics, prior attempts, and studied credits. It predicts academic risk in the initial weeks of the term, empowering academic advisors, mentors, and faculty to deploy proactive support interventions before students fall behind.

---

## ✨ Key Features

1. **Machine Learning Early Risk Engine**:
   - Trained on over 32,500 course enrollments using a **Random Forest Classifier** with balanced class weights.
   - Group-split validation by unique student ID to prevent data leakage.
   - High precision on the top 10% highest-risk students (98.9% precision).

2. **Full-Featured Flask REST API (`backend/app.py`)**:
   - Role-based institutional authentication (`/api/login`, `/api/logout`) with SHA-256 verification.
   - Cohort KPI metrics (`/api/stats`) and service health telemetry (`/api/health`).
   - Paginated, searchable, and filterable student directory (`/api/students`) plus new assessment submission and CSV export (`/api/students/export.csv`).
   - Dual prediction modes:
     - Real-time student record lookup (`/api/predict`).
     - "What-If" scenario simulation for custom student inputs (`/api/predict-custom`).
   - Cohort risk distribution analytics across modules and early active-day buckets (`/api/analytics`).
   - Persistent academic support & intervention notes tracker (`/api/interventions`) and department pilot walkthrough submissions (`/api/walkthrough`).

3. **BrightPath Campus 6-Slide Interactive Dashboard (`frontend/`)**:
   - **Faculty & Advisor Sign-In** screen with role selection (Faculty Advisor, Academic Mentor, Dept. Head) and one-click demo auto-fill.
   - **Slide 01 – Cohort Support Overview**: Live 3-tier Donut breakdown (`High Priority`, `Watchlist`, `On Track`) and priority check-in queue.
   - **Slide 02 – Early Signals & ML Simulator**: Real-time slider & dropdown simulator connected to `/api/predict-custom` with signal point-contribution breakdowns.
   - **Slide 03 – Risk Cohort Triage & Inspector**: Searchable, filterable roster (`32,593` enrollments), student benchmark bars, recommended mentoring steps, and live intervention logger.
   - **Slide 04 – Mentorship Playbook**, **Slide 05 – Outcomes Analytics**, and **Slide 06 – Campus Rollout & CSV Export**.
   - **Risk Tiering**:
     - High Priority (`>= 70%`)
     - Watchlist (`45% – 69.9%`)
     - On Track (`< 45%`)

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       Web Frontend                          │
│  (HTML5, CSS3, Plus Jakarta Sans, Chart.js, JavaScript)     │
│  - KPI Cards | Interactive Charts | Student Directory       │
│  - Dual-Mode Risk Predictor | Intervention Plan Tracker     │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP / JSON (CORS enabled)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    Flask REST Backend                       │
│  - Health, Stats, Roster, Prediction, Analytics APIs       │
│  - Academic Intervention Storage (interventions.json)       │
└──────────────────────────────┬──────────────────────────────┘
                               │
               ┌───────────────┴───────────────┐
               ▼                               ▼
┌──────────────────────────────┐ ┌────────────────────────────┐
│      Scikit-Learn Model      │ │     Preprocessed Dataset   │
│   (student_risk_model.pkl)   │ │ (StudentCourseFeatures.csv)│
│  - ColumnTransformer         │ │ - 32,593 enrollments       │
│  - Imputers, Scaler, OHE     │ │ - VLE Early Click Metrics  │
│  - Random Forest Classifier  │ │ - Demographics & Credits   │
└──────────────────────────────┘ └────────────────────────────┘
```

---

## 🤖 Machine Learning Pipeline

- **Features Used**:
  - *Numerical*: `num_of_prev_attempts`, `studied_credits`, `early_total_clicks`, `early_active_days`, `early_resources_accessed`.
  - *Categorical*: `code_module`, `code_presentation`, `gender`, `region`, `highest_education`, `imd_band`, `age_band`, `disability`.
- **Target Variable**: `at_risk` (1 = Withdrawn or Failed, 0 = Passed or Distinction).
- **Preprocessing Pipeline**:
  - Numerical: `SimpleImputer(strategy='median')` + `StandardScaler()`
  - Categorical: `SimpleImputer(strategy='most_frequent')` + `OneHotEncoder(handle_unknown='ignore')`
- **Model**: `RandomForestClassifier(n_estimators=100, max_depth=10, class_weight='balanced', random_state=42)`
- **Evaluation Highlights**:
  - Accuracy: **71.8%**
  - ROC-AUC: **0.803**
  - Precision @ Top 10%: **98.9%**

---

## 🔌 Backend REST API

Base URL: `http://127.0.0.1:5000`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Serves the BrightPath Campus frontend (`frontend/index.html`) |
| `POST` | `/api/login`, `/api/logout` | Faculty/Advisor/Dept. Head authentication & sign-out |
| `GET` | `/api/health`, `/api/stats` | Backend health check, cohort KPIs, and 3-tier breakdown |
| `GET`, `POST` | `/api/students` | Filtered, searchable, paginated student directory & new student assessment |
| `GET` | `/api/students/export.csv` | Formula-safe CSV download of prioritized cohort records |
| `GET`, `POST` | `/api/predict` | Predict risk for an existing student enrollment |
| `POST` | `/api/predict-custom` | Real-time "What-If" risk simulation for custom student attributes |
| `GET` | `/api/analytics` | Module retention rates and early active-day engagement trends |
| `GET`, `POST` | `/api/interventions` | List and log academic advisor intervention notes |
| `POST` | `/api/interventions/<intervention_id>/resolve` | Mark an intervention check-in as resolved |
| `GET`, `POST` | `/api/walkthrough` | Retrieve or submit campus walkthrough onboarding requests |

---

## 💻 Frontend User Interface

The web interface is located in the `frontend/` folder:
- `index.html`: Faculty & Advisor Sign-In + 6-slide BrightPath Campus workspace.
- `style.css`: Warm editorial daylight theme (`#FAF8F5` cream & `#0F6B5D` emerald palette) with responsive layout.
- `script.js`: Client-side slide navigation, live charts, ML simulator controls, and resilient `apiFetch()` client (supports both port `5000` and Live Server port `5500`).

---

## 📁 Project Structure

```
├── backend/
│   ├── __init__.py                         # Package marker for Gunicorn (`backend.app:app`)
│   ├── app.py                              # Production Flask REST API server & static host
│   ├── db.py                               # Neon PostgreSQL + local JSON dual persistence layer
│   ├── custom_students.json                # Seed/local custom student assessments
│   ├── interventions.json                  # Seed/local advisor intervention check-in notes
│   └── walkthroughs.json                   # Seed/local department onboarding requests
├── render.yaml                             # Render Blueprint config
├── requirements.txt                        # Python production dependencies
├── Procfile                                # Gunicorn process command
├── .env.example                            # Sample Neon DATABASE_URL config
├── cleaned_data/                           # Preprocessed OULAD CSV tables (<100 MB included)
├── frontend/
│   ├── assets/images/                      # Campus mentorship slide imagery
│   ├── index.html                          # Faculty Sign-In + 6-slide BrightPath dashboard
│   ├── style.css                           # Dashboard styling & responsive layout
│   └── script.js                           # Slide routing, SVG charts & REST integration
├── cleaning.ipynb                          # Data cleaning notebook
├── Dtata_Visualization.ipynb               # Exploratory data visualization notebook
├── ml_dataset.ipynb                        # Model experimentation & comparison notebook
├── train_model.py                          # Script to train and serialize Random Forest pipeline
├── test_backend.py                         # Automated test suite (9/9 passing integration tests)
├── START_PROJECT.bat                       # One-click Windows launcher
├── student_risk_model.pkl                  # Serialized Scikit-Learn Random Forest pipeline
├── StudentCourseFeatures.csv               # Master preprocessed feature dataset (32,593 rows)
├── Project_Report_PILLALA_NIHARIKA.docx    # Final GLA University project report
└── Readme.md                               # Project documentation
```

---

## 🚀 Installation & How to Run

### 1. Prerequisites
- Python 3.10+ (tested with Python 3.14)
- Web browser (Chrome, Edge, Firefox, Safari)

### 2. Install Required Python Packages
```bash
pip install flask flask-cors pandas numpy scikit-learn joblib
```

### 3. (Optional) Retrain Model
To re-run the training pipeline and generate `student_risk_model.pkl`:
```bash
python train_model.py
```

### 4. Run Automated Backend Tests
Verify all API routes and model inference (`9/9` checks):
```bash
python test_backend.py
```

### 5. Start the Application
Run the Flask server directly (or double-click `START_PROJECT.bat`):
```bash
python backend/app.py
```
Then open `http://127.0.0.1:5000` in your browser (also works with VS Code Live Server on `http://127.0.0.1:5500/frontend/index.html` while `backend/app.py` runs on port `5000`).

> **Note on Large Datasets:** Raw/combined OULAD clickstream CSVs exceeding GitHub's 100 MB file limit (`studentVle.csv`, `cleaned_data/student_vle_cleaned.csv`, `all_csv_combined.csv`) are excluded via `.gitignore`; `StudentCourseFeatures.csv` and all tables required to train and run the application are included.

---

## ☁️ Cloud Deployment (Render + Neon PostgreSQL)

1. **Create a Neon Database**: Sign in to [Neon](https://console.neon.tech/), create a project, and copy the PostgreSQL connection string (`postgresql://...?sslmode=require`).
2. **Deploy on Render via Blueprint**:
   - Sign in to [Render](https://dashboard.render.com/), click **New + -> Blueprint** (or **Web Service**), and select this GitHub repository.
   - Render detects `render.yaml` (`pip install -r requirements.txt && python train_model.py` + `gunicorn backend.app:app --workers 1 --threads 4 --bind 0.0.0.0:$PORT --timeout 120`).
   - Paste your Neon connection string into the `DATABASE_URL` environment variable.
3. **Automatic Schema & Seeding**: On first startup, `backend/db.py` creates `advisor_interventions`, `custom_assessments`, and `walkthrough_requests` in Neon and seeds initial sample records automatically. Verify live health at `https://<your-service>.onrender.com/api/health` (`"database": "neon-postgresql"`).

---

## 📊 Evaluation & Results

- **Cohort Insights**:
  - Safe students average **17.9 early active days** compared to **7.8 days** for at-risk students.
  - Safe students average **448 early clicks** compared to **143 clicks** for at-risk students.
  - Students with under 5 active days have an **80.8% failure/withdrawal rate**, whereas students with over 35 active days have a **78.6% pass/distinction rate**.
- **Actionable Outcomes**:
  - Academic advisors can filter the top 10% highest-risk students and deploy targeted early tutoring, VLE onboarding, or 1-on-1 consultations before the critical drop-deadline.
