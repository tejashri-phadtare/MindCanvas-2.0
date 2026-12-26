export const getMoodLabel = (score) => {
  const numericScore = Number(score);
  if (Number.isNaN(numericScore)) return "Unknown";
  if (numericScore <= 2) return "Very low";
  if (numericScore <= 4) return "Low";
  if (numericScore <= 6) return "Steady";
  if (numericScore <= 8) return "Good";
  return "Excellent";
};

export const parseMoodTimestamp = (value) => {
  if (!value) return null;

  const raw = String(value).trim();
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw)
    ? `${raw.replace(" ", "T")}Z`
    : raw;

  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatMoodDate = (value) => {
  const date = parseMoodTimestamp(value);
  if (!date) return value ? String(value) : "";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};

export const formatMoodShortDate = (value) => {
  const date = parseMoodTimestamp(value);
  if (!date) return "";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(date);
};
