"""Database persistence layer supporting Neon PostgreSQL with local JSON fallback."""

import json
import os
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

try:
    import psycopg
    from psycopg.rows import dict_row

    PSYCOPG_V3 = True
except ImportError:
    psycopg = None
    dict_row = None
    PSYCOPG_V3 = False

try:
    import psycopg2
    from psycopg2.extras import RealDictCursor
except ImportError:
    psycopg2 = None
    RealDictCursor = None


BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INTERVENTIONS_FILE = os.path.join(BASE_DIR, "backend", "interventions.json")
WALKTHROUGHS_FILE = os.path.join(BASE_DIR, "backend", "walkthroughs.json")
CUSTOM_STUDENTS_FILE = os.path.join(BASE_DIR, "backend", "custom_students.json")

_DB_INITIALIZED = False
_ACTIVE_BACKEND = "local-json"


def _load_dotenv_if_present() -> None:
    """Load key=value pairs from .env into os.environ without overriding existing vars."""
    env_path = os.path.join(BASE_DIR, ".env")
    if not os.path.isfile(env_path):
        return
    try:
        with open(env_path, "r", encoding="utf-8") as handle:
            for raw_line in handle:
                line = raw_line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, value = line.split("=", 1)
                key = key.strip()
                value = value.strip().strip('"').strip("'")
                if key and key not in os.environ:
                    os.environ[key] = value
    except OSError:
        pass


def normalize_postgres_url(raw_url: str) -> str:
    """Normalize Neon/Render Postgres URLs and enforce SSL for remote hosts."""
    url = (raw_url or "").strip()
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://"):]
    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    query_params = dict(parse_qsl(parsed.query, keep_blank_values=True))
    if host not in ("localhost", "127.0.0.1", "::1") and "sslmode" not in query_params:
        query_params["sslmode"] = "require"
    new_query = urlencode(query_params)
    return urlunparse(parsed._replace(query=new_query))


def _get_database_url() -> str:
    _load_dotenv_if_present()
    return os.environ.get("DATABASE_URL", "").strip()


def _connect():
    db_url = normalize_postgres_url(_get_database_url())
    if PSYCOPG_V3:
        return psycopg.connect(db_url, connect_timeout=10, row_factory=dict_row)
    if psycopg2 is not None:
        return psycopg2.connect(db_url, connect_timeout=10)
    raise RuntimeError("Neither psycopg (v3) nor psycopg2 is installed to connect to DATABASE_URL.")


def _fetch_all(query: str, params: tuple = ()) -> list:
    with _connect() as conn:
        if PSYCOPG_V3:
            with conn.cursor() as cur:
                cur.execute(query, params)
                return [dict(row) for row in cur.fetchall()]
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(query, params)
            return [dict(row) for row in cur.fetchall()]


def _execute(query: str, params: tuple = ()) -> int:
    with _connect() as conn:
        with conn.cursor() as cur:
            cur.execute(query, params)
            count = cur.rowcount
        conn.commit()
        return count


def load_json_list(filepath: str) -> list:
    if os.path.exists(filepath):
        try:
            with open(filepath, "r", encoding="utf-8") as handle:
                data = json.load(handle)
                return data if isinstance(data, list) else []
        except Exception:
            return []
    return []


def save_json_list(filepath: str, data: list) -> None:
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    with open(filepath, "w", encoding="utf-8") as handle:
        json.dump(data, handle, indent=2)


def init_db() -> str:
    """Create Neon PostgreSQL schema and seed initial records if tables are empty."""
    global _DB_INITIALIZED, _ACTIVE_BACKEND
    if _DB_INITIALIZED:
        return _ACTIVE_BACKEND

    db_url = _get_database_url()
    if not db_url:
        _ACTIVE_BACKEND = "local-json"
        _DB_INITIALIZED = True
        return _ACTIVE_BACKEND

    ddl_statements = [
        """
        CREATE TABLE IF NOT EXISTS advisor_interventions (
            id TEXT PRIMARY KEY,
            student_id TEXT NOT NULL,
            advisor TEXT NOT NULL,
            action_type TEXT NOT NULL,
            notes TEXT NOT NULL,
            date TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Active',
            resolved_at TEXT,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS custom_assessments (
            id_student_str TEXT PRIMARY KEY,
            student_name TEXT NOT NULL,
            code_module TEXT NOT NULL,
            code_presentation TEXT NOT NULL,
            gender TEXT,
            region TEXT,
            highest_education TEXT,
            imd_band TEXT,
            age_band TEXT,
            disability TEXT,
            num_of_prev_attempts DOUBLE PRECISION,
            studied_credits DOUBLE PRECISION,
            early_total_clicks DOUBLE PRECISION,
            early_active_days DOUBLE PRECISION,
            early_resources_accessed DOUBLE PRECISION,
            final_result TEXT,
            at_risk INTEGER,
            risk_probability DOUBLE PRECISION,
            risk_score INTEGER,
            risk_tier TEXT,
            primary_signal TEXT,
            is_custom BOOLEAN NOT NULL DEFAULT TRUE,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
        """,
        """
        CREATE TABLE IF NOT EXISTS walkthrough_requests (
            id TEXT PRIMARY KEY,
            faculty_name TEXT NOT NULL,
            email TEXT NOT NULL,
            department TEXT NOT NULL,
            created_at TEXT NOT NULL,
            inserted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
        """,
    ]

    with _connect() as conn:
        with conn.cursor() as cur:
            for ddl in ddl_statements:
                cur.execute(ddl)
        conn.commit()

    _seed_if_empty()
    _ACTIVE_BACKEND = "neon-postgresql"
    _DB_INITIALIZED = True
    return _ACTIVE_BACKEND


def _seed_if_empty() -> None:
    """Migrate non-test records from local JSON files into Neon on first startup."""
    existing_custom = _fetch_all("SELECT COUNT(*) AS cnt FROM custom_assessments")[0]["cnt"]
    if existing_custom == 0:
        for row in reversed(load_json_list(CUSTOM_STUDENTS_FILE)):
            create_custom_student(row)

    existing_intv = _fetch_all("SELECT COUNT(*) AS cnt FROM advisor_interventions")[0]["cnt"]
    if existing_intv == 0:
        seed_intv = [
            item for item in load_json_list(INTERVENTIONS_FILE)
            if item.get("advisor") != "Prof. Test"
        ]
        for item in reversed(seed_intv):
            create_intervention(item)

    existing_wt = _fetch_all("SELECT COUNT(*) AS cnt FROM walkthrough_requests")[0]["cnt"]
    if existing_wt == 0:
        seed_wt = [
            entry for entry in load_json_list(WALKTHROUGHS_FILE)
            if entry.get("facultyName") != "Dr. Test Faculty"
        ]
        for entry in reversed(seed_wt):
            create_walkthrough(entry)


def get_backend_mode() -> str:
    return init_db()


def list_interventions(student_id: str = "") -> list:
    if init_db() == "neon-postgresql":
        if student_id:
            return _fetch_all(
                """
                SELECT id, student_id, advisor, action_type, notes, date, status, resolved_at
                FROM advisor_interventions
                WHERE student_id = %s
                ORDER BY created_at DESC
                """,
                (student_id,),
            )
        return _fetch_all(
            """
            SELECT id, student_id, advisor, action_type, notes, date, status, resolved_at
            FROM advisor_interventions
            ORDER BY created_at DESC
            """
        )

    items = load_json_list(INTERVENTIONS_FILE)
    if student_id:
        items = [i for i in items if str(i.get("student_id")) == student_id]
    return items


def create_intervention(item: dict) -> dict:
    if init_db() == "neon-postgresql":
        _execute(
            """
            INSERT INTO advisor_interventions
                (id, student_id, advisor, action_type, notes, date, status, resolved_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT (id) DO NOTHING
            """,
            (
                str(item.get("id", "")),
                str(item.get("student_id", "")),
                str(item.get("advisor", "Academic Advisor")),
                str(item.get("action_type", "1-on-1 Advising Check-In")),
                str(item.get("notes", "")),
                str(item.get("date", "")),
                str(item.get("status", "Active")),
                item.get("resolved_at"),
            ),
        )
        return item

    items = load_json_list(INTERVENTIONS_FILE)
    items.insert(0, item)
    save_json_list(INTERVENTIONS_FILE, items)
    return item


def resolve_intervention_record(intervention_id: str, resolved_at: str) -> bool:
    if init_db() == "neon-postgresql":
        updated = _execute(
            """
            UPDATE advisor_interventions
            SET status = 'Resolved', resolved_at = %s
            WHERE id = %s
            """,
            (resolved_at, intervention_id),
        )
        return updated > 0

    items = load_json_list(INTERVENTIONS_FILE)
    found = False
    for item in items:
        if item.get("id") == intervention_id:
            item["status"] = "Resolved"
            item["resolved_at"] = resolved_at
            found = True
            break
    if found:
        save_json_list(INTERVENTIONS_FILE, items)
    return found


def list_custom_students() -> list:
    if init_db() == "neon-postgresql":
        rows = _fetch_all(
            """
            SELECT id_student_str, student_name, code_module, code_presentation,
                   gender, region, highest_education, imd_band, age_band, disability,
                   num_of_prev_attempts, studied_credits, early_total_clicks,
                   early_active_days, early_resources_accessed, final_result, at_risk,
                   risk_probability, risk_score, risk_tier, primary_signal, is_custom
            FROM custom_assessments
            ORDER BY created_at DESC
            """
        )
        for row in rows:
            try:
                sid_num = float(row["id_student_str"])
            except (TypeError, ValueError):
                sid_num = 0.0
            row["id_student"] = sid_num
            row["id_student_num"] = sid_num
        return rows

    return load_json_list(CUSTOM_STUDENTS_FILE)


def create_custom_student(record: dict) -> dict:
    if init_db() == "neon-postgresql":
        _execute(
            """
            INSERT INTO custom_assessments (
                id_student_str, student_name, code_module, code_presentation,
                gender, region, highest_education, imd_band, age_band, disability,
                num_of_prev_attempts, studied_credits, early_total_clicks,
                early_active_days, early_resources_accessed, final_result, at_risk,
                risk_probability, risk_score, risk_tier, primary_signal, is_custom
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT (id_student_str) DO NOTHING
            """,
            (
                str(record.get("id_student_str", "")),
                str(record.get("student_name", "")),
                str(record.get("code_module", "AAA")),
                str(record.get("code_presentation", "2013J")),
                str(record.get("gender", "M")),
                str(record.get("region", "East Anglian Region")),
                str(record.get("highest_education", "A Level or Equivalent")),
                str(record.get("imd_band", "50-60%")),
                str(record.get("age_band", "0-35")),
                str(record.get("disability", "N")),
                float(record.get("num_of_prev_attempts", 0) or 0),
                float(record.get("studied_credits", 60) or 60),
                float(record.get("early_total_clicks", 0) or 0),
                float(record.get("early_active_days", 0) or 0),
                float(record.get("early_resources_accessed", 0) or 0),
                str(record.get("final_result", "Pass")),
                int(record.get("at_risk", 0) or 0),
                float(record.get("risk_probability", 0) or 0),
                int(record.get("risk_score", 0) or 0),
                str(record.get("risk_tier", "On Track")),
                str(record.get("primary_signal", "")),
                bool(record.get("is_custom", True)),
            ),
        )
        return record

    items = load_json_list(CUSTOM_STUDENTS_FILE)
    items.insert(0, record)
    save_json_list(CUSTOM_STUDENTS_FILE, items)
    return record


def list_walkthroughs() -> list:
    if init_db() == "neon-postgresql":
        rows = _fetch_all(
            """
            SELECT id, faculty_name, email, department, created_at
            FROM walkthrough_requests
            ORDER BY inserted_at DESC
            """
        )
        return [
            {
                "id": r["id"],
                "facultyName": r["faculty_name"],
                "email": r["email"],
                "department": r["department"],
                "createdAt": r["created_at"],
            }
            for r in rows
        ]

    return load_json_list(WALKTHROUGHS_FILE)


def create_walkthrough(entry: dict) -> dict:
    if init_db() == "neon-postgresql":
        _execute(
            """
            INSERT INTO walkthrough_requests (id, faculty_name, email, department, created_at)
            VALUES (%s, %s, %s, %s, %s)
            ON CONFLICT (id) DO NOTHING
            """,
            (
                str(entry.get("id", "")),
                str(entry.get("facultyName", "")),
                str(entry.get("email", "")),
                str(entry.get("department", "Computer Science")),
                str(entry.get("createdAt", "")),
            ),
        )
        return entry

    items = load_json_list(WALKTHROUGHS_FILE)
    items.insert(0, entry)
    save_json_list(WALKTHROUGHS_FILE, items)
    return entry
