"""Experimental baseline mood score estimator using numerical mood history (1-10)."""

from datetime import datetime, timezone
import math

MIN_REQUIRED_RECORDS = 5
LATEST_WINDOW_SIZE = 3
TREND_THRESHOLD = 0.5
METHOD_NAME = "latest_3_moving_average"
EXPERIMENTAL_DISCLAIMER = (
    "Experimental statistical estimate based on recent numerical mood scores; "
    "not a clinically validated prediction."
)


def _extract_valid_scores(user_history):
    """Return finite numeric scores within the 1-10 range, ignoring invalid values."""
    if not isinstance(user_history, (list, tuple)):
        return []

    valid_scores = []
    for item in user_history:
        raw_value = item.get("mood_score") if isinstance(item, dict) else item
        if isinstance(raw_value, bool) or raw_value is None:
            continue

        try:
            score = float(raw_value)
        except (TypeError, ValueError):
            continue

        if math.isfinite(score) and 1.0 <= score <= 10.0:
            valid_scores.append(score)

    return valid_scores


def _compute_trend(latest_avg, earlier_avg):
    """Classify trend by comparing the latest window average against earlier scores."""
    diff = latest_avg - earlier_avg
    if diff > TREND_THRESHOLD:
        return "improving"
    if diff < -TREND_THRESHOLD:
        return "declining"
    return "stable"


def predict_next_mood(user_history=None):
    """
    Estimate the next numerical mood score from chronological mood history (oldest to newest).

    Requires at least 5 valid numerical scores (1-10). When sufficient data exists,
    returns the rounded 1-decimal average of the latest 3 scores and compares it
    against the average of all earlier scores.
    """
    valid_scores = _extract_valid_scores(user_history)
    timestamp = datetime.now(timezone.utc).isoformat()

    if len(valid_scores) < MIN_REQUIRED_RECORDS:
        return {
            "status": "insufficient_data",
            "predicted_score": None,
            "trend": "insufficient_data",
            "available_records": len(valid_scores),
            "required_records": MIN_REQUIRED_RECORDS,
            "method": METHOD_NAME,
            "timestamp": timestamp,
            "disclaimer": EXPERIMENTAL_DISCLAIMER,
        }

    latest_scores = valid_scores[-LATEST_WINDOW_SIZE:]
    earlier_scores = valid_scores[:-LATEST_WINDOW_SIZE]

    latest_avg = sum(latest_scores) / len(latest_scores)
    earlier_avg = sum(earlier_scores) / len(earlier_scores)

    return {
        "status": "ok",
        "predicted_score": round(latest_avg, 1),
        "trend": _compute_trend(latest_avg, earlier_avg),
        "records_used": len(valid_scores),
        "method": METHOD_NAME,
        "timestamp": timestamp,
        "disclaimer": EXPERIMENTAL_DISCLAIMER,
    }


def analyze_mood_trend(user_history):
    """Analyze directional mood trend from chronological numerical mood scores (1-10)."""
    valid_scores = _extract_valid_scores(user_history)
    if len(valid_scores) < MIN_REQUIRED_RECORDS:
        return {
            "status": "insufficient_data",
            "trend": "insufficient_data",
            "available_records": len(valid_scores),
            "required_records": MIN_REQUIRED_RECORDS,
        }

    latest_avg = sum(valid_scores[-LATEST_WINDOW_SIZE:]) / LATEST_WINDOW_SIZE
    earlier_avg = sum(valid_scores[:-LATEST_WINDOW_SIZE]) / len(
        valid_scores[:-LATEST_WINDOW_SIZE]
    )
    return {
        "status": "ok",
        "trend": _compute_trend(latest_avg, earlier_avg),
        "records_used": len(valid_scores),
    }
