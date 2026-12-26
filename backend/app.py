import sqlite3
from flask import Flask, request, jsonify
from flask_cors import CORS
from routes.activities import activities_bp
from routes.insights import insights_bp
from routes.mood import mood_bp
from services.mood_predict import predict_next_mood
from utils.db import get_db

app = Flask(__name__)
CORS(app)
app.register_blueprint(mood_bp, url_prefix="/api")
app.register_blueprint(activities_bp, url_prefix="/api")
app.register_blueprint(insights_bp, url_prefix="/api")


def ensure_demo_user():
    """Idempotently ensure the prototype demo user (id=1) exists."""
    conn = get_db()
    try:
        conn.execute(
            "INSERT OR IGNORE INTO users (id, username) VALUES (?, ?)",
            (1, "demo-user"),
        )
        conn.commit()
    finally:
        conn.close()


ensure_demo_user()

# ----------------------
# HEALTH CHECK
# ----------------------
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})

# ----------------------
# ANALYTICS
# ----------------------
@app.route("/api/analytics", methods=["GET"])
def analytics():
    return jsonify({
        "total_entries": 12,
        "most_common_mood": "happy"
    })

# ----------------------
# MOOD PREDICTION
# ----------------------
@app.route("/api/predict-mood", methods=["POST"])
def predict_mood():
    data = request.get_json(silent=True)
    if data is None:
        data = {}
    elif not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON payload"}), 400

    raw_user_id = data.get("user_id", 1)
    if isinstance(raw_user_id, (bool, float)) or raw_user_id is None:
        return jsonify({"error": "user_id must be a positive integer"}), 400

    try:
        user_id = int(raw_user_id)
    except (TypeError, ValueError):
        return jsonify({"error": "user_id must be a positive integer"}), 400

    if user_id <= 0:
        return jsonify({"error": "user_id must be a positive integer"}), 400

    conn = None
    try:
        conn = get_db()
        rows = conn.execute(
            "SELECT mood_score FROM mood_entries WHERE user_id = ? ORDER BY created_at ASC, id ASC",
            (user_id,),
        ).fetchall()
        scores = [row["mood_score"] for row in rows]
    except sqlite3.Error:
        return jsonify({"error": "Database error while retrieving mood history"}), 500
    finally:
        if conn is not None:
            conn.close()

    result = predict_next_mood(scores)
    return jsonify(result), 200

if __name__ == "__main__":
    app.run(debug=True)