import { useState } from "react";
import { saveMood } from "../services/api";

const getMoodLabel = (score) => {
  if (score <= 2) return "Very low";
  if (score <= 4) return "Low";
  if (score <= 6) return "Steady";
  if (score <= 8) return "Good";
  return "Excellent";
};

export default function MoodInput() {
  const [score, setScore] = useState(5);
  const [note, setNote] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const userId = 1; // demo user ID matching SQLite users.id
  const sliderProgress = `${((score - 1) / 9) * 100}%`;

  const handleSave = async (event) => {
    if (event) {
      event.preventDefault();
    }

    setError("");
    setStatus("");
    setIsSaving(true);

    try {
      await saveMood(userId, Number(score), note);
      setStatus("Mood saved!");
      setNote("");
    } catch (err) {
      const message =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Unable to save mood. Please ensure the backend server is running and try again.";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container mood-container">
      <section className="card card--elevated mood-card" aria-labelledby="mood-heading">
        <header className="mood-header">
          <span className="badge badge--sage">Daily Check-in</span>
          <h1 id="mood-heading">How are you feeling?</h1>
          <p className="page-subtitle">
            Take a quiet moment to rate your mood and jot down any thoughts from today.
          </p>
        </header>

        <form className="stack stack--lg" onSubmit={handleSave}>
          <div className="field">
            <div className="mood-slider-header">
              <label htmlFor="mood-score" className="field-label">
                Mood scale
              </label>
              <span className="mood-score-pill" aria-live="polite">
                <span>{score} / 10</span>
                <span className="mood-score-descriptor">· {getMoodLabel(score)}</span>
              </span>
            </div>

            <input
              id="mood-score"
              className="mood-slider"
              type="range"
              min="1"
              max="10"
              value={score}
              style={{ "--range-progress": sliderProgress }}
              aria-valuemin={1}
              aria-valuemax={10}
              aria-valuenow={score}
              onChange={(e) => setScore(Number(e.target.value))}
            />

            <div className="mood-scale-labels" aria-hidden="true">
              <span>1 = Very low</span>
              <span>10 = Excellent</span>
            </div>
          </div>

          <div className="field">
            <label htmlFor="mood-note" className="field-label">
              Reflection note <span className="field-optional">(optional)</span>
            </label>
            <textarea
              id="mood-note"
              className="textarea"
              rows={4}
              placeholder="What's on your mind today?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {error && (
            <p className="feedback feedback--error" role="alert">
              {error}
            </p>
          )}
          {status && (
            <p className="feedback feedback--success" role="status">
              {status}
            </p>
          )}

          <div className="mood-actions">
            <button type="submit" className="btn btn--primary" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
