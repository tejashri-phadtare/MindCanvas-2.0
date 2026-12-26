from flask import Blueprint, request, jsonify
from services.sentiment_service import analyze_sentiment
from utils.db import get_db

mood_bp = Blueprint("mood", __name__)

@mood_bp.route("/mood", methods=["POST"])
def add_mood():
    data = request.get_json()
    note = data.get("note", "")
    sentiment = analyze_sentiment(note)

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute(
        "INSERT INTO mood_entries (user_id, mood_score, note, sentiment) VALUES (?, ?, ?, ?)",
        (data.get("user_id", 1), data["mood_score"], note, sentiment)
    )

    conn.commit()
    conn.close()

    return jsonify({"message": "Mood saved"})


@mood_bp.route("/mood", methods=["GET"])
def get_moods():
    user_id = request.args.get("user_id", 1)

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT * FROM mood_entries WHERE user_id=? ORDER BY created_at DESC",
        (user_id,)
    )

    data = cursor.fetchall()
    conn.close()

    return jsonify([dict(row) for row in data])