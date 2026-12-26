"""Lightweight VADER sentiment analysis helper for mood reflection notes."""

from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

_analyzer = SentimentIntensityAnalyzer()


def analyze_sentiment(text):
    """Return 'Positive', 'Negative', 'Neutral', or None for empty text."""
    if text is None or not isinstance(text, str):
        return None

    cleaned = text.strip()
    if not cleaned:
        return None

    compound = _analyzer.polarity_scores(cleaned)["compound"]
    if compound >= 0.05:
        return "Positive"
    if compound <= -0.05:
        return "Negative"
    return "Neutral"
