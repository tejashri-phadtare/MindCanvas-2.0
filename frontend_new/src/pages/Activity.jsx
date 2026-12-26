import { useEffect, useState } from "react";
import { addActivity, getActivities } from "../services/api";
import { formatMoodDate } from "../utils/moodFormatters";

export default function Activity({ userId = 1 }) {
  const resolvedUserId = userId ?? 1;

  const [activityName, setActivityName] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const items = await getActivities(resolvedUserId);
        if (active) {
          setActivities(items);
          setLoadError("");
        }
      } catch (err) {
        if (active) {
          const message =
            err?.response?.data?.error ||
            err?.response?.data?.message ||
            "Unable to load activities. Please ensure the backend server is running.";
          setLoadError(message);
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
  }, [resolvedUserId, reloadToken]);

  const handleRetry = () => {
    setLoading(true);
    setLoadError("");
    setReloadToken((count) => count + 1);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("");

    const trimmedName = activityName.trim();
    if (!trimmedName) {
      setError("Please enter an activity name.");
      return;
    }

    if (duration !== "" && (!Number.isInteger(Number(duration)) || Number(duration) <= 0)) {
      setError("Duration must be a positive whole number of minutes.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        user_id: resolvedUserId,
        activity_name: trimmedName,
        description: description.trim(),
      };
      if (duration !== "") {
        payload.duration = Number(duration);
      }

      await addActivity(payload);
      setStatus("Activity saved!");
      setActivityName("");
      setDescription("");
      setDuration("");
      setReloadToken((count) => count + 1);
    } catch (err) {
      const message =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Unable to save activity. Please ensure the backend server is running and try again.";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container mood-container stack stack--lg">
      <section className="card card--elevated mood-card" aria-labelledby="activity-heading">
        <header className="mood-header">
          <span className="badge badge--sage">Wellness Log</span>
          <h1 id="activity-heading">Activities</h1>
          <p className="page-subtitle">
            Record mindful habits, movement, or calming routines that support your day.
          </p>
        </header>

        <form className="stack stack--lg" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="activity-name" className="field-label">
              Activity name
            </label>
            <input
              id="activity-name"
              name="activity_name"
              type="text"
              className="input"
              placeholder="e.g., Morning walk, Journaling, Deep breathing"
              value={activityName}
              onChange={(e) => setActivityName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="activity-duration" className="field-label">
              Duration in minutes <span className="field-optional">(optional)</span>
            </label>
            <input
              id="activity-duration"
              name="duration"
              type="number"
              min="1"
              step="1"
              className="input"
              placeholder="e.g., 15"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="activity-description" className="field-label">
              Description <span className="field-optional">(optional)</span>
            </label>
            <textarea
              id="activity-description"
              name="description"
              className="textarea"
              rows={3}
              placeholder="Add any helpful notes about how this activity felt..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
              {isSaving ? "Saving..." : "Save Activity"}
            </button>
          </div>
        </form>
      </section>

      <section className="stack" aria-labelledby="recent-activities-heading">
        <div className="dashboard-section-header">
          <div>
            <h2 id="recent-activities-heading">Recent Activities</h2>
            <p className="dashboard-section-subtitle">
              Your logged wellness activities
            </p>
          </div>
          {!loading && !loadError && (
            <span className="badge badge--sage">
              {activities.length} {activities.length === 1 ? "entry" : "entries"}
            </span>
          )}
        </div>

        {loading && (
          <div className="card dashboard-state" role="status">
            <p className="dashboard-state-title">Loading activities...</p>
          </div>
        )}

        {!loading && loadError && (
          <div className="card dashboard-state" role="alert">
            <p className="feedback feedback--error">{loadError}</p>
            <div className="dashboard-state-actions">
              <button type="button" className="btn btn--secondary" onClick={handleRetry}>
                Try again
              </button>
            </div>
          </div>
        )}

        {!loading && !loadError && activities.length === 0 && (
          <div className="card card--subtle">
            <p className="dashboard-state-copy">
              No activities logged yet. Use the form above to add your first activity.
            </p>
          </div>
        )}

        {!loading && !loadError && activities.length > 0 && (
          <div className="stack">
            {activities.map((item, index) => (
              <article key={item.id ?? index} className="card card--interactive mood-history-card">
                <div className="mood-card-header">
                  <strong>{item.activity_name}</strong>
                  <div className="cluster">
                    {item.duration != null && (
                      <span className="badge">{item.duration} min</span>
                    )}
                    {item.created_at && (
                      <time className="mood-card-date" dateTime={item.created_at}>
                        {formatMoodDate(item.created_at)}
                      </time>
                    )}
                  </div>
                </div>
                <p className={`mood-card-note${item.description ? "" : " is-empty"}`}>
                  {item.description || "No description"}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
