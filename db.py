"""
SQLite persistence for custom frames, saved searches & listing alerts (FR-10),
and shareable fit profile snapshots (FR-13).
No account is required to search; riders can delete their data at any time.
"""

from __future__ import annotations

import json
import os
import secrets
import sqlite3
import time
from typing import Any, Dict, List, Optional

DB_PATH = os.environ.get(
    "FIT_FINDER_DB",
    os.path.join(os.path.dirname(os.path.abspath(__file__)), "fit_finder.db"),
)


def _conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with _conn() as c:
        c.execute(
            """
            CREATE TABLE IF NOT EXISTS custom_models (
                model_id TEXT PRIMARY KEY,
                payload TEXT NOT NULL,
                created_at REAL NOT NULL
            )
            """
        )
        c.execute(
            """
            CREATE TABLE IF NOT EXISTS saved_alerts (
                alert_id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT,
                query TEXT,
                filters_json TEXT NOT NULL,
                fit_profile_json TEXT NOT NULL,
                created_at REAL NOT NULL
            )
            """
        )
        c.execute(
            """
            CREATE TABLE IF NOT EXISTS shared_profiles (
                share_id TEXT PRIMARY KEY,
                payload TEXT NOT NULL,
                created_at REAL NOT NULL
            )
            """
        )
        c.commit()


def list_custom_models() -> List[Dict[str, Any]]:
    with _conn() as c:
        rows = c.execute("SELECT payload FROM custom_models ORDER BY created_at DESC").fetchall()
    return [json.loads(r["payload"]) for r in rows]


def save_custom_model(model: Dict[str, Any]) -> Dict[str, Any]:
    with _conn() as c:
        c.execute(
            "INSERT OR REPLACE INTO custom_models (model_id, payload, created_at) VALUES (?, ?, ?)",
            (model["model_id"], json.dumps(model), time.time()),
        )
        c.commit()
    return model


def list_alerts() -> List[Dict[str, Any]]:
    with _conn() as c:
        rows = c.execute("SELECT * FROM saved_alerts ORDER BY created_at DESC").fetchall()
    out = []
    for r in rows:
        out.append({
            "alert_id": r["alert_id"],
            "name": r["name"],
            "email": r["email"],
            "query": r["query"],
            "filters": json.loads(r["filters_json"]),
            "fit_profile": json.loads(r["fit_profile_json"]),
            "created_at": r["created_at"],
        })
    return out


def create_alert(
    name: str,
    email: str,
    query: str,
    filters: Dict[str, Any],
    fit_profile: Dict[str, Any],
) -> Dict[str, Any]:
    alert_id = "al_" + secrets.token_hex(5)
    now = time.time()
    with _conn() as c:
        c.execute(
            """
            INSERT INTO saved_alerts (alert_id, name, email, query, filters_json, fit_profile_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (alert_id, name, email, query, json.dumps(filters), json.dumps(fit_profile), now),
        )
        c.commit()
    return {
        "alert_id": alert_id,
        "name": name,
        "email": email,
        "query": query,
        "filters": filters,
        "fit_profile": fit_profile,
        "created_at": now,
    }


def delete_alert(alert_id: str) -> bool:
    with _conn() as c:
        cur = c.execute("DELETE FROM saved_alerts WHERE alert_id = ?", (alert_id,))
        c.commit()
    return cur.rowcount > 0


def create_share_snapshot(payload: Dict[str, Any]) -> str:
    share_id = secrets.token_urlsafe(6)
    with _conn() as c:
        c.execute(
            "INSERT INTO shared_profiles (share_id, payload, created_at) VALUES (?, ?, ?)",
            (share_id, json.dumps(payload), time.time()),
        )
        c.commit()
    return share_id


def get_share_snapshot(share_id: str) -> Optional[Dict[str, Any]]:
    with _conn() as c:
        row = c.execute("SELECT payload FROM shared_profiles WHERE share_id = ?", (share_id,)).fetchone()
    if not row:
        return None
    return json.loads(row["payload"])
