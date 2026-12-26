import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getMoods } from "../services/api";
import MoodCard from "../components/MoodCard";
import MoodTrendChart from "../components/mood/MoodTrendChart";
import { getMoodLabel, parseMoodTimestamp } from "../utils/moodFormatters";

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  const userId = 1;

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const moods = await getMoods(userId);
        if (active) {
          setData(moods);
          setError("");
        }
      } catch (err) {
        if (active) {
          const message =
            err?.response?.data?.error ||
            err?.response?.data?.message ||
            "Unable to load mood history. Please ensure the backend server is running.";
          setError(message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [reloadToken]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadToken((count) => count + 1);
  };

  const orderedEntries = useMemo(() => {
    return [...data].sort((a, b) => {
      const timeA = parseMoodTimestamp(a.created_at)?.getTime() ?? 0;
      const timeB = parseMoodTimestamp(b.created_at)?.getTime() ?? 0;
      if (timeB !== timeA) return timeB - timeA;
      return (b.id ?? 0) - (a.id ?? 0);
    });
  }, [data]);

  const stats = useMemo(() => {
    if (orderedEntries.length === 0) {
      return {
        latestScore: null,
        latestLabel: "No entries yet",
        averageScore: null,
        totalCount: 0,
      };
    }

    const numericScores = orderedEntries
      .map((item) => Number(item.mood_score))
      .filter((score) => !Number.isNaN(score));

    const latestScore = numericScores.length > 0 ? numericScores[0] : null;
    const averageScore =
      numericScores.length > 0
        ? (
            numericScores.reduce((sum, score) => sum + score, 0) /
            numericScores.length
          ).toFixed(1)
        : null;

    return {
      latestScore,
      latestLabel: latestScore !== null ? getMoodLabel(latestScore) : "Unavailable",
      averageScore,
      totalCount: orderedEntries.length,
    };
  }, [orderedEntries]);

  return (
    <div className="container dashboard-container">
      <header className="dashboard-header">
        <div className="dashboard-header-copy">
          <span className="badge badge--sage">Wellness Overview</span>
          <h1>Welcome back</h1>
          <p className="page-subtitle">
            Track your recent reflections, notice gentle patterns, and stay connected with how you feel.
          </p>
        </div>

        <Link to="/" className="btn btn--primary dashboard-cta">
          Log Mood
        </Link>
      </header>

      {loading && (
        <section className="card card--elevated dashboard-state" role="status">
          <p className="dashboard-state-title">Loading your mood history...</p>
          <p className="dashboard-state-copy">
            Gathering your recent check-ins and calculating summary insights.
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

      {!loading && !error && orderedEntries.length === 0 && (
        <section className="card card--elevated dashboard-empty">
          <h2>No mood entries yet</h2>
          <p className="page-subtitle">
            Start with a quick daily check-in to see your summary metrics, mood trend, and reflection history here.
          </p>
          <div className="dashboard-state-actions">
            <Link to="/" className="btn btn--primary">
              Log your first mood
            </Link>
          </div>
        </section>
      )}

      {!loading && !error && orderedEntries.length > 0 && (
        <div className="stack stack--lg">
          <section className="grid grid--3" aria-label="Summary statistics">
            <article className="card stat-card">
              <p className="stat-label">Latest Mood</p>
              <p className="stat-value">
                {stats.latestScore !== null ? `${stats.latestScore} / 10` : "—"}
              </p>
              <span className="badge badge--sage">{stats.latestLabel}</span>
            </article>

            <article className="card stat-card">
              <p className="stat-label">Average Mood</p>
              <p className="stat-value">
                {stats.averageScore !== null ? `${stats.averageScore} / 10` : "—"}
              </p>
              <p className="stat-caption">Across {stats.totalCount} check-in{stats.totalCount === 1 ? "" : "s"}</p>
            </article>

            <article className="card stat-card">
              <p className="stat-label">Total Check-ins</p>
              <p className="stat-value">{stats.totalCount}</p>
              <p className="stat-caption">Saved reflections</p>
            </article>
          </section>

          <section className="card card--elevated chart-card" aria-labelledby="trend-heading">
            <div className="dashboard-section-header">
              <div>
                <h2 id="trend-heading">Mood Trend</h2>
                <p className="dashboard-section-subtitle">
                  Chronological scores from oldest to newest
                </p>
              </div>
              <span className="badge">1–10 Scale</span>
            </div>

            <MoodTrendChart entries={orderedEntries} />
          </section>

          <section className="dashboard-history" aria-labelledby="history-heading">
            <div className="dashboard-section-header">
              <div>
                <h2 id="history-heading">Recent Check-ins</h2>
                <p className="dashboard-section-subtitle">
                  Your most recent mood scores and reflection notes
                </p>
              </div>
              <span className="badge badge--sage">
                {orderedEntries.length} {orderedEntries.length === 1 ? "entry" : "entries"}
              </span>
            </div>

            <div className="grid grid--2">
              {orderedEntries.map((item, index) => (
                <MoodCard key={item.id ?? index} mood={item} />
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
