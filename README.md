# MindCanvas 2.0

A calm, minimal mental-wellness tracking and mood analytics web application built with **React**, **Vite**, **Flask**, and **SQLite** as a final-year AI & Data Science portfolio project.

MindCanvas 2.0 helps users record daily mood check-ins and wellness activities, automatically tags reflection notes with VADER sentiment analysis, visualizes mood trends over time, and provides transparent statistical insights alongside an experimental moving-average mood forecast.

---

## Key Features

- **Daily Mood Check-In (`/`):** Interactive 1–10 mood slider (`1 = Very low` to `10 = Excellent`), optional reflection note, clear inline loading/success/error states, and automatic backend VADER sentiment classification (`Positive`, `Negative`, `Neutral`, or `None` for empty notes).
- **Wellness Dashboard (`/dashboard`):** Live summary cards (**Latest Mood**, **Average Mood**, **Total Check-ins**), a dependency-free responsive SVG mood-trend chart ordered chronologically, and check-in history cards displaying mood labels, formatted timestamps, and color-coded sentiment badges.
- **Activities Log (`/activity`):** Record wellness activities (required activity name, optional description, and optional duration in minutes) and review recent logged activities.
- **Mood Insights & Experimental Forecast (`/insights`):**
  - Personalized, non-judgmental reflection guidance based on both average mood score and recent trend (`improving`, `declining`, `stable`, or `insufficient_data`).
  - 7-day **Weekly Summary**, **1–10 Score Distribution**, **VADER Sentiment Distribution** (`Positive`, `Negative`, `Neutral`, `Unlabeled`), and recent reflections.
  - **Experimental Mood Forecast** card powered by a transparent `latest_3_moving_average` baseline (requires at least **5** valid historical mood records).
- **Calm & Minimal Design System:** Responsive mobile-first layout using CSS custom properties, `Inter` typography, and an earthy sage/olive/cream palette.
- **Exploratory Data Analysis Notebook (`notebooks/mindcanvas_eda.ipynb`):** Read-only SQLite exploration and leak-free time-series feature engineering notebook.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`frontend_new/`)** | React 19.2.5, Vite 8.0.10, React Router DOM 7.14.2, Axios 1.15.2, Custom CSS Design System (`Inter`) |
| **Backend (`backend/`)** | Python, Flask 3.1.3, Flask-Cors 6.0.2, SQLite (`sqlite3`), `vaderSentiment` 3.3.2 |
| **Data Science & EDA (`notebooks/`)** | Jupyter Notebook, Pandas, NumPy, Matplotlib |

---

## Project Structure

```text
MindCanvas-2.0/
├── backend/
│   ├── app.py                              # Flask entry point, blueprint registration, demo user init
│   ├── config.py                           # Centralized SQLite DB_PATH configuration
│   ├── init_db.py                          # Safe database initializer (skips if DB already exists)
│   ├── schema.sql                          # SQLite table definitions
│   ├── requirements.txt                    # Pinned backend Python dependencies
│   ├── routes/
│   │   ├── mood.py                         # /api/mood GET & POST with VADER sentiment
│   │   ├── activities.py                   # /api/activities GET & POST
│   │   └── insights.py                     # /api/insights GET
│   ├── services/
│   │   ├── insight_services.py             # Mood aggregations, distributions, trend & suggestions
│   │   ├── mood_predict.py                 # Experimental 3-entry moving-average baseline
│   │   └── sentiment_service.py            # VADER SentimentIntensityAnalyzer wrapper
│   └── utils/
│       └── db.py                           # SQLite connection helper
├── frontend_new/                           # Active React + Vite frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx                         # App shell & routes (/, /dashboard, /activity, /insights)
│       ├── components/
│       │   ├── Navbar.jsx                  # Responsive navigation bar with NavLink active states
│       │   ├── MoodCard.jsx                # Mood entry card with score, date & sentiment badge
│       │   └── mood/
│       │       └── MoodTrendChart.jsx      # Dependency-free responsive SVG line chart
│       ├── pages/
│       │   ├── MoodInput.jsx               # Daily mood check-in page
│       │   ├── Dashboard.jsx               # Summary stats, trend chart & mood history
│       │   ├── Activity.jsx                # Activity logging & recent activities
│       │   └── Insights.jsx                # Analytics, distributions, suggestions & forecast
│       ├── services/
│       │   ├── api.jsx                     # Centralized Axios API client
│       │   └── firebase.jsx                # Placeholder Firebase config (not active)
│       ├── styles/
│       │   ├── tokens.css                  # Palette, typography, spacing & radius variables
│       │   ├── base.css                    # Reset, typography & focus states
│       │   ├── layout.css                  # Containers & responsive grids
│       │   ├── components.css              # Cards, buttons, inputs, charts & badges
│       │   └── styles.css                  # Single CSS entry point
│       └── utils/
│           └── moodFormatters.js           # Mood scale labels & timestamp formatters
├── notebooks/
│   └── mindcanvas_eda.ipynb                # Read-only EDA & time-series feature engineering
├── tests/                                  # Placeholder test structure
├── .gitignore
└── README.md
```

> **Note:** `frontend/` is an older legacy directory; `frontend_new/` is the active frontend application.

---

## Setup Instructions (Windows PowerShell)

### 1. Backend Setup & Database Initialization

Open PowerShell from the repository root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Initialize the SQLite database (`backend/database/database.db`):

```powershell
python init_db.py
```

> `python init_db.py` creates a fresh SQLite database at `DB_PATH` (`backend/database/database.db`) **only when one does not already exist**. If a database file is already present, initialization is skipped with a warning to protect existing data.

Start the Flask API server (`http://127.0.0.1:5000`):

```powershell
python app.py
```

On startup, `ensure_demo_user()` idempotently creates the prototype demo user (`id = 1`, `username = "demo-user"`) if it is not already present.

### 2. Frontend Setup (`frontend_new/`)

Open a second PowerShell terminal from the repository root:

```powershell
cd frontend_new
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

To create a production build (`frontend_new/dist/`):

```powershell
npm run build
```

---

## Verified API Endpoints

Base URL: `http://127.0.0.1:5000/api`

| Method | Endpoint | Description | Notes |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Backend health check | Returns `{"status": "ok"}`. |
| `GET` | `/api/mood?user_id=1` | Fetch mood history | Ordered newest-first (`created_at DESC`). Includes `sentiment`. |
| `POST` | `/api/mood` | Save mood check-in | Accepts `{ user_id, mood_score, note }`; computes VADER `sentiment` on `note`. |
| `GET` | `/api/activities?user_id=1` | Fetch logged activities | Ordered newest-first (`created_at DESC, id DESC`). |
| `POST` | `/api/activities` | Save an activity | Validates non-empty `activity_name` and optional positive integer `duration`. |
| `GET` | `/api/insights?user_id=1` | Compute mood insights | Returns `total_entries`, `average_mood`, `trend`, `distribution` (1–10), `sentiment_distribution`, `weekly_summary`, `suggestion`, and `recent_entries`. |
| `POST` | `/api/predict-mood` | Experimental mood forecast | Reads chronological `mood_score` records from SQLite for `user_id` (default `1`). Requires **>= 5** valid scores; otherwise returns `status: "insufficient_data"`. |
| `GET` | `/api/analytics` | Sample analytics stub | **Placeholder:** currently returns static sample data (`total_entries: 12`, `most_common_mood: "happy"`), not live database analytics. |

---

## Exploratory Data Analysis (EDA) Notebook

Location: `notebooks/mindcanvas_eda.ipynb`

- Connects to `backend/database/database.db` in **SQLite read-only URI mode** (`?mode=ro`) using paths resolved relative to the project root.
- Loads genuine mood records for `user_id = 1` without displaying raw personal reflection notes.
- Covers dataset overview, data types, missing values, descriptive statistics, 1–10 score distribution, and chronological mood plots with small-sample safeguards.
- Includes a **Feature Engineering – Mood Time Series** section constructing leak-free lagged and rolling features (`previous_mood_score`, `historical_average`, `rolling_average_3`, `mood_change`, `rolling_std_3`) strictly from past observations (`mood_score.shift(1)`).
- *Notebook dependencies:* Running `notebooks/mindcanvas_eda.ipynb` requires `pandas`, `numpy`, and `matplotlib` in your Jupyter kernel environment (these are separate from `backend/requirements.txt`).

---

## Screenshots

Screenshots for the **Mood Check-In (`/`)**, **Dashboard (`/dashboard`)**, **Activities (`/activity`)**, and **Insights (`/insights`)** views will be added here after final UI captures are recorded.

---

## Limitations & Future Improvements

### Current Limitations
- **Experimental Forecasting:** `/api/predict-mood` uses a simple moving-average baseline (`latest_3_moving_average`) and requires at least **5** valid mood entries; it is an experimental statistical estimate and not a clinically validated prediction.
- **Static `/api/analytics` Endpoint:** `/api/analytics` currently returns hardcoded sample JSON rather than live SQLite aggregates (real analytics are served through `/api/insights` and computed on `/dashboard`).
- **Single Demo User:** Frontend pages default to `userId = 1` (`demo-user`); `frontend_new/src/services/firebase.jsx` contains placeholder configuration and authentication is not yet wired.
- **Placeholder Modules:** `Breathing.jsx`, `DrawingPad.jsx`, `MoodChart.js`, `backend/models/sentiment.py`, and files under `tests/` are empty/unfinished placeholders.
- **Legacy Schema Compatibility:** `routes/activities.py` inspects `PRAGMA table_info(activities)` at runtime so databases created before `duration` was added to `schema.sql` continue working without migration errors (though `duration` is only persisted when that column exists).

### Future Improvements
- Implement full user authentication and map authenticated accounts to per-user records.
- Replace the `/api/analytics` stub with live SQLite aggregations or retire it in favor of `/api/insights`.
- Add automated backend (`pytest`) and frontend (`Vitest` / Playwright) test suites.
- Complete the breathing exercise and drawing canvas components and correlate logged activities with mood trends.
