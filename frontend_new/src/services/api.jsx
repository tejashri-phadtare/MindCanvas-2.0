import axios from "axios";

// Create ONE central API instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// ----------------------
// HEALTH CHECK
// ----------------------
export const checkBackend = async () => {
  const res = await api.get("/health");
  return res.data;
};

// ----------------------
// ANALYTICS
// ----------------------
export const getAnalytics = async () => {
  const res = await api.get("/analytics");
  return res.data;
};

// ----------------------
// MOOD ENTRIES
// ----------------------
export const saveMood = async (userId, score, note) => {
  const res = await api.post("/mood", {
    user_id: userId,
    mood_score: Number(score),
    note,
  });
  return res.data;
};

export const getMoods = async (userId) => {
  const res = await api.get("/mood", {
    params: { user_id: userId },
  });
  return Array.isArray(res.data) ? res.data : [];
};

// ----------------------
// ACTIVITIES
// ----------------------
export const addActivity = async ({ user_id, activity_name, description, duration }) => {
  const payload = {
    user_id,
    activity_name,
    description,
  };
  if (duration !== undefined && duration !== null && duration !== "") {
    payload.duration = Number(duration);
  }
  const res = await api.post("/activities", payload);
  return res.data;
};

export const getActivities = async (userId) => {
  const res = await api.get("/activities", {
    params: { user_id: userId },
  });
  return Array.isArray(res.data) ? res.data : [];
};

// ----------------------
// INSIGHTS
// ----------------------
export const getInsights = async (userId = 1) => {
  const res = await api.get("/insights", {
    params: { user_id: userId },
  });
  return res.data;
};

// ----------------------
// MOOD PREDICTION
// ----------------------
export const predictMood = async (userId = 1) => {
  const res = await api.post("/predict-mood", {
    user_id: userId,
  });
  return res.data;
};