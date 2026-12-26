import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getInsights, predictMood } from "../services/api";
import MoodCard from "../components/MoodCard";
import { getMoodLabel } from "../utils/moodFormatters";

const TREND_META = {
  improving: {
    label: "Improving",
    description: "Recent check-ins are trending higher than earlier entries.",
  },
  declining: {
    label: "Declining",
    description: "Recent check-ins are lower than earlier entries.",
  },
  stable: {
    label: "Stable",
    description: "Your mood scores have stayed steady across recent entries.",
  },
  insufficient_data: {
    label: "Need more data",
    description: "Log at least two check-ins to reveal a directional trend.",
  },
};

const DEFAULT_DISCLAIMER =
  "Experimental statistical estimate based on recent numerical mood scores; not a clinically validated prediction.";

const SENTIMENT_CATEGORIES = [
  { key: "Positive", fillColor: "var(--color-sage)" },
  { key: "Negative", fillColor: "#c56b60" },
  { key: "Neutral", fillColor: "rgba(41, 51, 45, 0.42)" },
  { key: "Unlabeled", fillColor: "rgba(41, 51, 45, 0.2)" },
];

export default function Insights() {
  const [data, setData] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [forecastError, setForecastError] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  const userId = 1;

  useEffect(() => {
    let active = true;

    const load = async () => {
      const [insightsResult, forecastResult] = await Promise.allSettled([
        getInsights(userId),
        predictMood(userId),
      ]);

      if (!active) return;

      if (insightsResult.status === "fulfilled") {
        setData(insightsResult.value);
        setError("");
      } else {
        const err = insightsResult.reason;
        const message =
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Unable to load insights. Please ensure the backend server is running.";
        setError(message);
      }

      if (forecastResult.status === "fulfilled") {
        setForecast(forecastResult.value);
        setForecastError("");
      } else {
        const err = forecastResult.reason;
        const message =
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Unable to load experimental mood forecast right now.";
        setForecast(null);
        setForecastError(message);
      }

      setLoading(false);
    };

    load();
    return () => {
      active = false;
    };
  }, [reloadToken]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setForecastError("");
    setReloadToken((count) => count + 1);
  };

  const totalEntries = data?.total_entries ?? 0;
  const averageMood = data?.average_mood ?? null;
  const trendInfo = TREND_META[data?.trend] || TREND_META.insufficient_data;
  const weeklyEntries = data?.weekly_summary?.entries ?? 0;
  const weeklyAverage = data?.weekly_summary?.average_mood ?? null;
  const distribution = data?.distribution || {};
  const sentimentDistribution = data?.sentiment_distribution || {};
  const recentEntries = Array.isArray(data?.recent_entries) ? data.recent_entries : [];

  const scoreRows = Array.from({ length: 10 }, (_, idx) => {
    const score = 10 - idx;
    const count = Number(distribution[String(score)] || 0);
    return { score, count };
  });
  const maxDistributionCount = Math.max(1, ...scoreRows.map((row) => row.count));

  const sentimentRows = SENTIMENT_CATEGORIES.map(({ key, fillColor }) => ({
    key,
    fillColor,
    count: Number(sentimentDistribution[key] || 0),
  }));
  const maxSentimentCount = Math.max(1, ...sentimentRows.map((row) => row.count));

  const forecastTrendLabel =
    TREND_META[forecast?.trend]?.label || forecast?.trend || "—";

  return (
    <div className="container">
      <header className="dashboard-header">
        <div className="dashboard-header-copy">
          <span className="badge badge--sage">Mood Analytics</span>
          <h1>Insights</h1>
          <p className="page-subtitle">
            Calm, data-grounded patterns drawn from your recorded mood check-ins.
          </p>
        </div>

        <Link to="/" className="btn btn--primary dashboard-cta">
          Log Mood
        </Link>
      </header>

      {loading && (
        <section className="card card--elevated dashboard-state" role="status">
          <p className="dashboard-state-title">Loading your insights...</p>
          <p className="dashboard-state-copy">
            Analyzing your mood trends, weekly summary, and score distribution.
          </p>
        </section>
      )}

      {!loading && error && (
        <section className="card card--elevated dashboard-state" role="alert">
          <p className="feedback feedback--error">{error}</p>
          <div className="dashboard-state-actions">
            <button type="button" className="btn btn--secondary" onClick={handleRetry}>
              Try again
            </button>
          </div>
        </section>
      )}

      {!loading && !error && totalEntries === 0 && (
        <section className="card card--elevated dashboard-empty">
          <h2>No mood insights yet</h2>
          <p className="page-subtitle">
            {data?.suggestion ||
              "Log your first mood check-in to unlock trends, weekly averages, and personalized guidance."}
          </p>
          <div className="dashboard-state-actions">
            <Link to="/" className="btn btn--primary">
              Log your first mood
            </Link>
          </div>
        </section>
      )}

      {!loading && !error && totalEntries > 0 && (
        <div className="stack stack--lg">
          <section className="card card--subtle insight-suggestion" aria-labelledby="suggestion-heading">
            <span className="badge">Personalized Reflection</span>
            <h2 id="suggestion-heading" className="insight-suggestion-title">
              {data.suggestion}
            </h2>
          </section>

          <section className="grid grid--3" aria-label="Core mood insights">
            <article className="card stat-card">
              <p className="stat-label">Average Mood</p>
              <p className="stat-value">
                {averageMood !== null ? `${averageMood} / 10` : "—"}
              </p>
              <span className="badge badge--sage">
                {averageMood !== null ? getMoodLabel(averageMood) : "Unavailable"}
              </span>
            </article>

            <article className="card stat-card">
              <p className="stat-label">Mood Trend</p>
              <p className="stat-value insight-trend-value">{trendInfo.label}</p>
              <p className="stat-caption">{trendInfo.description}</p>
            </article>

            <article className="card stat-card">
              <p className="stat-label">Total Check-ins</p>
              <p className="stat-value">{totalEntries}</p>
              <p className="stat-caption">All recorded mood entries</p>
            </article>
          </section>

          <section className="card card--elevated insight-panel" aria-labelledby="forecast-heading">
            <div className="dashboard-section-header">
              <div>
                <h2 id="forecast-heading">Experimental Mood Forecast</h2>
                <p className="dashboard-section-subtitle">
                  Moving-average baseline from recent numerical check-ins
                </p>
              </div>
              <span className="badge badge--sage">Experimental</span>
            </div>

            {forecastError && (
              <p className="feedback feedback--error" role="alert">
                {forecastError}
              </p>
            )}

            {!forecastError && forecast?.status === "ok" && (
              <div className="stack">
                <div className="grid grid--3">
                  <div className="insight-weekly-metric">
                    <span className="stat-label">Predicted score</span>
                    <strong className="insight-weekly-number">
                      {forecast.predicted_score !== null && forecast.predicted_score !== undefined
                        ? `${forecast.predicted_score} / 10`
                        : "—"}
                    </strong>
                  </div>

                  <div className="insight-weekly-metric">
                    <span className="stat-label">Forecast trend</span>
                    <strong className="insight-weekly-number">{forecastTrendLabel}</strong>
                  </div>

                  <div className="insight-weekly-metric">
                    <span className="stat-label">Records used</span>
                    <strong className="insight-weekly-number">
                      {forecast.records_used ?? "—"}
                    </strong>
                  </div>
                </div>

                <p className="dashboard-section-subtitle">
                  {forecast.disclaimer || DEFAULT_DISCLAIMER}
                </p>
              </div>
            )}

            {!forecastError && forecast?.status === "insufficient_data" && (
              <div className="stack">
                <div className="insight-weekly-metric">
                  <span className="stat-label">Check-ins available</span>
                  <strong className="insight-weekly-number">
                    {forecast.available_records ?? 0} / {forecast.required_records ?? 5} required
                  </strong>
                </div>
                <p className="dashboard-state-copy">
                  At least {forecast.required_records ?? 5} genuine mood check-ins are needed
                  before generating an experimental forecast. Keep logging daily check-ins to
                  unlock this estimate.
                </p>
                <p className="dashboard-section-subtitle">
                  {forecast.disclaimer || DEFAULT_DISCLAIMER}
                </p>
              </div>
            )}
          </section>

          <section className="grid grid--2" aria-label="Weekly summary and score distribution">
            <article className="card card--elevated insight-panel" aria-labelledby="weekly-heading">
              <div className="dashboard-section-header">
                <div>
                  <h2 id="weekly-heading">Weekly Summary</h2>
                  <p className="dashboard-section-subtitle">
                    Activity over the last 7 days
                  </p>
                </div>
                <span className="badge badge--sage">7 Days</span>
              </div>

              <div className="stack">
                <div className="insight-weekly-metric">
                  <span className="stat-label">Entries this week</span>
                  <strong className="insight-weekly-number">{weeklyEntries}</strong>
                </div>
                <div className="insight-weekly-metric">
                  <span className="stat-label">7-day average</span>
                  <strong className="insight-weekly-number">
                    {weeklyAverage !== null ? `${weeklyAverage} / 10` : "—"}
                  </strong>
                </div>
                <p className="dashboard-section-subtitle">
                  {weeklyEntries === 0
                    ? "No check-ins recorded in the past seven days."
                    : weeklyAverage !== null
                      ? `Your 7-day average sits in the "${getMoodLabel(weeklyAverage)}" range.`
                      : ""}
                </p>
              </div>
            </article>

            <article className="card card--elevated insight-panel" aria-labelledby="distribution-heading">
              <div className="dashboard-section-header">
                <div>
                  <h2 id="distribution-heading">Score Distribution</h2>
                  <p className="dashboard-section-subtitle">
                    Frequency across scores 1 to 10
                  </p>
                </div>
                <span className="badge">1–10 Scale</span>
              </div>

              <ul className="insight-dist-list">
                {scoreRows.map(({ score, count }) => {
                  const widthPercent =
                    count > 0 ? Math.max(8, Math.round((count / maxDistributionCount) * 100)) : 0;

                  return (
                    <li key={score} className="insight-dist-row">
                      <span className="insight-dist-score">{score}</span>
                      <div
                        className="insight-dist-track"
                        role="progressbar"
                        aria-label={`Score ${score}`}
                        aria-valuemin={0}
                        aria-valuemax={totalEntries}
                        aria-valuenow={count}
                      >
                        <div
                          className="insight-dist-fill"
                          style={{ width: `${widthPercent}%` }}
                        />
                      </div>
                      <span className="insight-dist-count">{count}</span>
                    </li>
                  );
                })}
              </ul>
            </article>
          </section>

          <section className="card card--elevated insight-panel" aria-labelledby="sentiment-distribution-heading">
            <div className="dashboard-section-header">
              <div>
                <h2 id="sentiment-distribution-heading">Sentiment Distribution</h2>
                <p className="dashboard-section-subtitle">
                  Reflection tone across recorded check-ins
                </p>
              </div>
              <span className="badge">VADER NLP</span>
            </div>

            <ul className="insight-dist-list">
              {sentimentRows.map(({ key, count, fillColor }) => {
                const widthPercent =
                  count > 0 ? Math.max(8, Math.round((count / maxSentimentCount) * 100)) : 0;

                return (
                  <li
                    key={key}
                    className="insight-dist-row"
                    style={{ gridTemplateColumns: "82px 1fr 28px" }}
                  >
                    <span className="insight-dist-score" style={{ textAlign: "left" }}>
                      {key}
                    </span>
                    <div
                      className="insight-dist-track"
                      role="progressbar"
                      aria-label={`${key} sentiment`}
                      aria-valuemin={0}
                      aria-valuemax={totalEntries}
                      aria-valuenow={count}
                    >
                      <div
                        className="insight-dist-fill"
                        style={{ width: `${widthPercent}%`, backgroundColor: fillColor }}
                      />
                    </div>
                    <span className="insight-dist-count">{count}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          {recentEntries.length > 0 && (
            <section className="dashboard-history" aria-labelledby="recent-insights-heading">
              <div className="dashboard-section-header">
                <div>
                  <h2 id="recent-insights-heading">Recent Reflections</h2>
                  <p className="dashboard-section-subtitle">
                    Latest check-ins included in this analysis
                  </p>
                </div>
                <Link to="/dashboard" className="btn btn--secondary">
                  Full Dashboard
                </Link>
              </div>

              <div className="grid grid--2">
                {recentEntries.map((item, index) => (
                  <MoodCard key={item.id ?? index} mood={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
