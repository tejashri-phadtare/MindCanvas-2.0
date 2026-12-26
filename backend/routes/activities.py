from flask import Blueprint, jsonify, request
from utils.db import get_db

activities_bp = Blueprint("activities", __name__)


def _has_duration_column(cursor):
    columns = {row["name"] for row in cursor.execute("PRAGMA table_info(activities)").fetchall()}
    return "duration" in columns


@activities_bp.route("/activities", methods=["GET"])
def get_activities():
    raw_user_id = request.args.get("user_id", 1)
    try:
        user_id = int(raw_user_id)
    except (TypeError, ValueError):
        return jsonify({"error": "user_id must be an integer"}), 400

    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT * FROM activities WHERE user_id = ? ORDER BY created_at DESC, id DESC",
            (user_id,),
        ).fetchall()
        return jsonify([dict(row) for row in rows]), 200
    finally:
        conn.close()


@activities_bp.route("/activities", methods=["POST"])
def add_activity():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload"}), 400

    try:
        user_id = int(data.get("user_id", 1))
    except (TypeError, ValueError):
        return jsonify({"error": "user_id must be an integer"}), 400

    activity_name = str(data.get("activity_name") or "").strip()
    if not activity_name:
        return jsonify({"error": "activity_name is required"}), 400

    description = str(data.get("description") or "").strip()

    raw_duration = data.get("duration")
    duration = None
    if raw_duration is not None and raw_duration != "":
        try:
            duration = int(raw_duration)
            if duration <= 0:
                raise ValueError
        except (TypeError, ValueError):
            return jsonify({"error": "duration must be a positive integer"}), 400

    conn = get_db()
    try:
        cursor = conn.cursor()
        if _has_duration_column(cursor):
            cursor.execute(
                "INSERT INTO activities (user_id, activity_name, description, duration) VALUES (?, ?, ?, ?)",
                (user_id, activity_name, description, duration),
            )
        else:
            cursor.execute(
                "INSERT INTO activities (user_id, activity_name, description) VALUES (?, ?, ?)",
                (user_id, activity_name, description),
            )
        new_id = cursor.lastrowid
        conn.commit()

        row = conn.execute(
            "SELECT * FROM activities WHERE id = ?",
            (new_id,),
        ).fetchone()
        return jsonify({"message": "Activity saved", "activity": dict(row)}), 201
    finally:
        conn.close()
