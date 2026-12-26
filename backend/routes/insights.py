from flask import Blueprint, jsonify, request
from services.insight_services import build_mood_insights
from utils.db import get_db

insights_bp = Blueprint("insights", __name__)


@insights_bp.route("/insights", methods=["GET"])
def get_insights():
    raw_user_id = request.args.get("user_id", 1)
    try:
        user_id = int(raw_user_id)
        if user_id <= 0:
            raise ValueError
    except (TypeError, ValueError):
        return jsonify({"error": "user_id must be a positive integer"}), 400

    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT id, user_id, mood_score, note, sentiment, created_at "
            "FROM mood_entries WHERE user_id = ? ORDER BY created_at ASC, id ASC",
            (user_id,),
        ).fetchall()
        entries = [dict(row) for row in rows]
        return jsonify(build_mood_insights(entries)), 200
    finally:
        conn.close()
