import {
  formatMoodDate,
  formatMoodShortDate,
  parseMoodTimestamp,
} from "../../utils/moodFormatters";

const CHART_WIDTH = 640;
const CHART_HEIGHT = 220;
const PADDING = { top: 20, right: 20, bottom: 34, left: 36 };
const Y_TICKS = [10, 7, 4, 1];

export default function MoodTrendChart({ entries = [] }) {
  if (!Array.isArray(entries) || entries.length < 2) {
    return (
      <div className="chart-empty" role="status">
        <p className="chart-empty-title">Not enough data for a trend yet</p>
        <p className="chart-empty-copy">
          Log at least two mood check-ins to visualize how your mood changes over time.
        </p>
      </div>
    );
  }

  const chronological = [...entries].sort((a, b) => {
    const timeA = parseMoodTimestamp(a.created_at)?.getTime() ?? 0;
    const timeB = parseMoodTimestamp(b.created_at)?.getTime() ?? 0;
    if (timeA !== timeB) return timeA - timeB;
    return (a.id ?? 0) - (b.id ?? 0);
  });

  const plotWidth = CHART_WIDTH - PADDING.left - PADDING.right;
  const plotHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
  const baselineY = PADDING.top + plotHeight;

  const getY = (score) => {
    const clamped = Math.min(10, Math.max(1, Number(score) || 1));
    return PADDING.top + ((10 - clamped) / 9) * plotHeight;
  };

  const points = chronological.map((entry, index) => {
    const x =
      chronological.length === 1
        ? PADDING.left + plotWidth / 2
        : PADDING.left + (index / (chronological.length - 1)) * plotWidth;
    const y = getY(entry.mood_score);

    return {
      x,
      y,
      id: entry.id ?? index,
      score: Number(entry.mood_score),
      shortDate: formatMoodShortDate(entry.created_at),
      fullDate: formatMoodDate(entry.created_at),
    };
  });

  const linePath = points
    .map((pt, index) => `${index === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baselineY.toFixed(
    1
  )} L ${points[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`;

  const xLabelIndices =
    points.length >= 3
      ? [0, Math.floor((points.length - 1) / 2), points.length - 1]
      : [0, points.length - 1];

  return (
    <div className="chart-wrapper">
      <svg
        className="mood-trend-svg"
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        role="img"
        aria-label={`Mood trend line chart across ${points.length} entries, ordered oldest to newest`}
      >
        <defs>
          <linearGradient id="moodAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-sage)" stopOpacity="0.32" />
            <stop offset="100%" stopColor="var(--color-muted-green)" stopOpacity="0.04" />
          </linearGradient>
        </defs>

        {Y_TICKS.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={PADDING.left}
                y1={y}
                x2={CHART_WIDTH - PADDING.right}
                y2={y}
                className="chart-grid-line"
              />
              <text
                x={PADDING.left - 10}
                y={y + 4}
                textAnchor="end"
                className="chart-axis-label"
              >
                {tick}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#moodAreaGradient)" />
        <path d={linePath} fill="none" className="chart-line" />

        {points.map((pt) => (
          <circle
            key={pt.id}
            cx={pt.x}
            cy={pt.y}
            r="4.5"
            className="chart-point"
          >
            <title>
              {`Score: ${pt.score} / 10${pt.fullDate ? ` (${pt.fullDate})` : ""}`}
            </title>
          </circle>
        ))}

        {xLabelIndices.map((pointIdx, labelIdx) => {
          const pt = points[pointIdx];
          if (!pt.shortDate) return null;
          const anchor =
            labelIdx === 0
              ? "start"
              : labelIdx === xLabelIndices.length - 1
                ? "end"
                : "middle";

          return (
            <text
              key={`${pt.id}-${labelIdx}`}
              x={pt.x}
              y={CHART_HEIGHT - 8}
              textAnchor={anchor}
              className="chart-axis-label"
            >
              {pt.shortDate}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
