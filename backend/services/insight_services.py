from datetime import datetime, timedelta, timezone
import math

_SUGGESTION_MATRIX = {
    ("low", "improving"): (
        "Your recent check-ins show gentle upward momentum. Acknowledge this small step "
        "forward and continue leaning on restful routines."
    ),
    ("moderate", "improving"): (
        "Your mood has been trending upward recently—nice progress. Notice which daily "
        "habits or activities have helped support this shift."
    ),
    ("positive", "improving"): (
        "Your mood is trending upward and remains strong. Keep nurturing the routines "
        "and activities that are working well for you."
    ),
    ("low", "declining"): (
        "Your recent scores have dipped a bit. Be gentle with yourself, prioritize rest, "
        "and consider connecting with a friend, family member, or supportive resource."
    ),
    ("moderate", "declining"): (
        "Your mood has eased downward recently, which is okay to notice. A quiet walk, "
        "journaling, or a brief pause for rest may help you recharge."
    ),
    ("positive", "declining"): (
        "Your overall mood remains positive, though recent check-ins have dipped slightly. "
        "Taking a brief pause for rest or a calming activity could help restore balance."
    ),
    ("low", "stable"): (
        "Your mood has been holding steady in a lower range. Keep checking in gently and "
        "give yourself space for rest and small comforting routines."
    ),
    ("moderate", "stable"): (
        "Your mood has been steady lately. Staying consistent with simple self-care—like "
        "mindful breathing, movement, or journaling—can help maintain balance."
    ),
    ("positive", "stable"): (
        "Your mood has been consistently positive and steady. Keep up the daily self-care "
        "habits that help you stay grounded."
    ),
    ("low", "insufficient_data"): (
        "Thanks for checking in. Consider taking a gentle break, resting, or reaching out "
        "to someone you trust as you continue tracking."
    ),
    ("moderate", "insufficient_data"): (
        "You have made a helpful start. Keep logging check-ins over the coming days to "
        "uncover clearer patterns."
    ),
    ("positive", "insufficient_data"): (
        "Great start with your check-in. Continue logging over the next few days to track "
        "your mood patterns."
    ),
}


def _mood_band(avg):
    if avg < 4:
        return "low"
    if avg < 6:
        return "moderate"
    return "positive"


def _build_suggestion(avg, trend):
    if avg is None:
        return "No valid mood scores recorded yet."
    band = _mood_band(avg)
    return _SUGGESTION_MATRIX.get(
        (band, trend),
        _SUGGESTION_MATRIX[(band, "insufficient_data")],
    )


def _parse_created_at(value):
    if not value:
        return None
    raw = str(value).strip()
    if raw.endswith("Z"):
        raw = f"{raw[:-1]}+00:00"
    elif " " in raw and "T" not in raw:
        raw = raw.replace(" ", "T", 1)

    try:
        dt = datetime.fromisoformat(raw)
    except ValueError:
        return None

    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def _sort_chronological(entries):
    return sorted(
        entries,
        key=lambda item: (
            _parse_created_at(item.get("created_at"))
            or datetime.min.replace(tzinfo=timezone.utc),
            item.get("id") or 0,
        ),
    )


def _parse_valid_score(raw_value):
    if isinstance(raw_value, bool) or raw_value is None:
        return None
    try:
        score = float(raw_value)
    except (TypeError, ValueError):
        return None
    if not math.isfinite(score) or not (1.0 <= score <= 10.0):
        return None
    return score


def _compute_trend(scores):
    if len(scores) < 2:
        return "insufficient_data"

    midpoint = len(scores) // 2
    earlier = scores[:midpoint]
    recent = scores[midpoint:]
    diff = (sum(recent) / len(recent)) - (sum(earlier) / len(earlier))

    if diff >= 0.5:
        return "improving"
    if diff <= -0.5:
        return "declining"
    return "stable"


def generate_insight(moods):
    if not moods:
        return "No data available"

    chronological = _sort_chronological(moods)
    scores = [
        score
        for m in chronological
        if (score := _parse_valid_score(m.get("mood_score"))) is not None
    ]
    if not scores:
        return "No data available"

    avg = sum(scores) / len(scores)
    trend = _compute_trend(scores)
    return _build_suggestion(avg, trend)


_SENTIMENT_LABELS = {
    "positive": "Positive",
    "negative": "Negative",
    "neutral": "Neutral",
}


def build_mood_insights(entries):
    distribution = {str(score): 0 for score in range(1, 11)}
    sentiment_distribution = {
        "Positive": 0,
        "Negative": 0,
        "Neutral": 0,
        "Unlabeled": 0,
    }

    if not entries:
        return {
            "total_entries": 0,
            "average_mood": None,
            "trend": "insufficient_data",
            "distribution": distribution,
            "sentiment_distribution": sentiment_distribution,
            "weekly_summary": {
                "entries": 0,
                "average_mood": None,
            },
            "suggestion": (
                "No mood entries yet. Start with a quick daily check-in to unlock "
                "personalized insights."
            ),
            "recent_entries": [],
        }

    chronological = _sort_chronological(entries)
    scores = []
    weekly_scores = []
    cutoff = datetime.now(timezone.utc) - timedelta(days=7)

    for entry in chronological:
        raw_sentiment = entry.get("sentiment")
        sentiment_key = (
            _SENTIMENT_LABELS.get(raw_sentiment.strip().lower(), "Unlabeled")
            if isinstance(raw_sentiment, str) and raw_sentiment.strip()
            else "Unlabeled"
        )
        sentiment_distribution[sentiment_key] += 1

        score = _parse_valid_score(entry.get("mood_score"))
        if score is None:
            continue

        scores.append(score)
        bucket = int(round(score))
        if 1 <= bucket <= 10:
            distribution[str(bucket)] += 1

        parsed_dt = _parse_created_at(entry.get("created_at"))
        if parsed_dt is not None and parsed_dt >= cutoff:
            weekly_scores.append(score)

    total_entries = len(chronological)
    average_mood = round(sum(scores) / len(scores), 2) if scores else None
    weekly_avg = round(sum(weekly_scores) / len(weekly_scores), 2) if weekly_scores else None
    trend = _compute_trend(scores)
    suggestion = _build_suggestion(average_mood, trend)
    recent_entries = list(reversed(chronological))[:5]

    return {
        "total_entries": total_entries,
        "average_mood": average_mood,
        "trend": trend,
        "distribution": distribution,
        "sentiment_distribution": sentiment_distribution,
        "weekly_summary": {
            "entries": len(weekly_scores),
            "average_mood": weekly_avg,
        },
        "suggestion": suggestion,
        "recent_entries": recent_entries,
    }
