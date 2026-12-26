import { formatMoodDate, getMoodLabel } from "../utils/moodFormatters";

const SENTIMENT_STYLES = {
  positive: {
    label: "Positive",
    style: {
      backgroundColor: "var(--bg-surface-subtle)",
      color: "var(--accent-primary)",
    },
  },
  negative: {
    label: "Negative",
    style: {
      backgroundColor: "rgba(168, 68, 58, 0.1)",
      color: "#7c2d25",
    },
  },
  neutral: {
    label: "Neutral",
    style: {
      backgroundColor: "rgba(41, 51, 45, 0.08)",
      color: "var(--text-secondary)",
    },
  },
};

export default function MoodCard({ mood }) {
  const score = Number(mood.mood_score);
  const hasValidScore = !Number.isNaN(score);
  const label = hasValidScore ? getMoodLabel(score) : "Unknown";
  const formattedDate = formatMoodDate(mood.created_at);
  const hasNote = Boolean(mood.note && String(mood.note).trim());

  const sentimentKey =
    typeof mood.sentiment === "string" ? mood.sentiment.trim().toLowerCase() : "";
  const sentimentBadge = SENTIMENT_STYLES[sentimentKey] || null;

  return (
    <article className="card card--interactive mood-history-card">
      <div className="mood-card-header">
        <div className="cluster" style={{ gap: "var(--space-2)" }}>
          <span className="badge">
            <span>{hasValidScore ? `${score} / 10` : "—"}</span>
            <span className="mood-score-descriptor">· {label}</span>
          </span>

          {sentimentBadge && (
            <span
              className="badge"
              style={sentimentBadge.style}
              aria-label={`Sentiment: ${sentimentBadge.label}`}
            >
              {sentimentBadge.label}
            </span>
          )}
        </div>

        {formattedDate && (
          <time className="mood-card-date" dateTime={mood.created_at}>
            {formattedDate}
          </time>
        )}
      </div>

      <p className={`mood-card-note${hasNote ? "" : " is-empty"}`}>
        {hasNote ? mood.note : "No note"}
      </p>
    </article>
  );
}
