import { useEffect, useRef, useState } from "react";

const SESSION_DURATION_MS = 60 * 1000;
const INHALE_SECONDS = 4;
const EXHALE_SECONDS = 6;
const CYCLE_SECONDS = INHALE_SECONDS + EXHALE_SECONDS;
const TICK_MS = 100;

const MIN_SCALE = 0.62;
const MAX_SCALE = 1.0;
const REST_SCALE = 0.72;

const easeInOutSine = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);

const formatTime = (totalSeconds) => {
  const safeSeconds = Math.max(0, totalSeconds);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

const MEMORY_SYMBOLS = [
  {
    pairId: "leaf",
    label: "Leaf",
    icon: (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    ),
  },
  {
    pairId: "sun",
    label: "Sun",
    icon: (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    ),
  },
  {
    pairId: "wave",
    label: "Wave",
    icon: (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M2 10c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
        <path d="M2 16c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
      </svg>
    ),
  },
  {
    pairId: "moon",
    label: "Moon",
    icon: (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
    ),
  },
  {
    pairId: "cloud",
    label: "Cloud",
    icon: (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
      </svg>
    ),
  },
  {
    pairId: "bloom",
    label: "Bloom",
    icon: (
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="2.5" />
        <path d="M12 3c2 2.5 2 5 0 6.5C10 8 10 5.5 12 3Z" />
        <path d="M12 21c2-2.5 2-5 0-6.5-2 1.5-2 4 0 6.5Z" />
        <path d="M3 12c2.5-2 5-2 6.5 0-1.5 2-4 2-6.5 0Z" />
        <path d="M21 12c-2.5-2-5-2-6.5 0 1.5 2 4 2 6.5 0Z" />
      </svg>
    ),
  },
];

const createShuffledDeck = () => {
  const deck = MEMORY_SYMBOLS.flatMap((symbol) => [
    { ...symbol, id: `${symbol.pairId}-a` },
    { ...symbol, id: `${symbol.pairId}-b` },
  ]);

  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return deck;
};

function MemoryMatch() {
  const [cards, setCards] = useState(() => createShuffledDeck());
  const [flippedIds, setFlippedIds] = useState([]);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [moves, setMoves] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const flipTimeoutRef = useRef(null);

  const isComplete = matchedPairs.length === MEMORY_SYMBOLS.length;

  useEffect(() => {
    if (!hasStarted || isComplete) return undefined;

    const timerId = setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, 1000);

    return () => {
      clearInterval(timerId);
    };
  }, [hasStarted, isComplete]);

  useEffect(() => {
    return () => {
      if (flipTimeoutRef.current !== null) {
        clearTimeout(flipTimeoutRef.current);
      }
    };
  }, []);

  const handleRestart = () => {
    if (flipTimeoutRef.current !== null) {
      clearTimeout(flipTimeoutRef.current);
      flipTimeoutRef.current = null;
    }
    setCards(createShuffledDeck());
    setFlippedIds([]);
    setMatchedPairs([]);
    setMoves(0);
    setElapsedSeconds(0);
    setHasStarted(false);
    setIsLocked(false);
  };

  const handleCardClick = (card) => {
    if (
      isLocked ||
      isComplete ||
      flippedIds.includes(card.id) ||
      matchedPairs.includes(card.pairId) ||
      flippedIds.length >= 2
    ) {
      return;
    }

    if (!hasStarted) {
      setHasStarted(true);
    }

    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length < 2) return;

    setMoves((count) => count + 1);
    const firstCard = cards.find((item) => item.id === nextFlipped[0]);

    if (firstCard && firstCard.pairId === card.pairId) {
      setMatchedPairs((prev) => [...prev, card.pairId]);
      setFlippedIds([]);
      return;
    }

    setIsLocked(true);
    flipTimeoutRef.current = setTimeout(() => {
      setFlippedIds([]);
      setIsLocked(false);
      flipTimeoutRef.current = null;
    }, 850);
  };

  return (
    <section
      className="card card--elevated memory-card-panel"
      aria-labelledby="memory-match-heading"
    >
      <div className="memory-header">
        <div className="memory-header-copy">
          <span id="memory-match-heading" className="badge badge--sage">
            Memory Match
          </span>
          <p className="memory-subtitle">
            Find all 6 calming pairs at your own pace.
          </p>
        </div>

        <div className="memory-stats">
          <span className="memory-stat-pill" aria-label={`Moves: ${moves}`}>
            Moves: {moves}
          </span>
          <span
            className="memory-stat-pill"
            aria-label={`Elapsed time: ${formatTime(elapsedSeconds)}`}
          >
            Time: {formatTime(elapsedSeconds)}
          </span>
        </div>
      </div>

      <div className="memory-grid" role="grid" aria-label="Memory Match cards">
        {cards.map((card, index) => {
          const isMatched = matchedPairs.includes(card.pairId);
          const isFlipped = isMatched || flippedIds.includes(card.id);

          return (
            <button
              key={card.id}
              type="button"
              className={`memory-tile${isFlipped ? " is-flipped" : ""}${
                isMatched ? " is-matched" : ""
              }`}
              onClick={() => handleCardClick(card)}
              disabled={isMatched || (isLocked && !isFlipped)}
              aria-label={
                isMatched
                  ? `${card.label}, matched`
                  : isFlipped
                    ? `${card.label}, revealed`
                    : `Hidden card ${index + 1}`
              }
              aria-pressed={isFlipped}
            >
              <div className="memory-tile-inner">
                <div className="memory-face memory-face--back" aria-hidden="true">
                  <span className="memory-back-dot" />
                </div>
                <div className="memory-face memory-face--front" aria-hidden="true">
                  {card.icon}
                  <span className="memory-face-label">{card.label}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {isComplete && (
        <p className="feedback feedback--success breathing-completion" role="status">
          All 6 pairs matched in {moves} moves and {formatTime(elapsedSeconds)}. Well done taking a calm, focused break.
        </p>
      )}

      <div className="memory-footer">
        <button
          type="button"
          className={`btn ${isComplete ? "btn--primary" : "btn--secondary"}`}
          onClick={handleRestart}
        >
          Restart Game
        </button>
      </div>
    </section>
  );
}

export default function MiniGames() {
  const [status, setStatus] = useState("idle"); // "idle" | "running" | "paused" | "completed"
  const [elapsedMs, setElapsedMs] = useState(0);
  const elapsedRef = useRef(0);

  useEffect(() => {
    elapsedRef.current = elapsedMs;
  }, [elapsedMs]);

  useEffect(() => {
    if (status !== "running") return undefined;

    const startTime = Date.now() - elapsedRef.current;

    const intervalId = setInterval(() => {
      const nextElapsed = Math.min(SESSION_DURATION_MS, Date.now() - startTime);
      elapsedRef.current = nextElapsed;
      setElapsedMs(nextElapsed);

      if (nextElapsed >= SESSION_DURATION_MS) {
        clearInterval(intervalId);
        setStatus("completed");
      }
    }, TICK_MS);

    return () => {
      clearInterval(intervalId);
    };
  }, [status]);

  const handleStart = () => {
    elapsedRef.current = 0;
    setElapsedMs(0);
    setStatus("running");
  };

  const handlePause = () => {
    setStatus("paused");
  };

  const handleResume = () => {
    setStatus("running");
  };

  const handleRestart = () => {
    elapsedRef.current = 0;
    setElapsedMs(0);
    setStatus("running");
  };

  const elapsedSeconds = elapsedMs / 1000;
  const remainingSessionSeconds = Math.ceil(
    Math.max(0, SESSION_DURATION_MS - elapsedMs) / 1000
  );
  const sessionProgressPct = (elapsedMs / SESSION_DURATION_MS) * 100;

  const cyclePosition = elapsedSeconds % CYCLE_SECONDS;
  const isInhale = cyclePosition < INHALE_SECONDS;

  let phaseLabel = "READY";
  let countdown = INHALE_SECONDS;
  let bubbleScale = REST_SCALE;
  let phaseCaption = "4s inhale · 6s exhale";

  if (status === "running" || status === "paused") {
    if (isInhale) {
      const progress = cyclePosition / INHALE_SECONDS;
      phaseLabel = "INHALE";
      countdown = Math.max(1, Math.ceil(INHALE_SECONDS - cyclePosition));
      bubbleScale = MIN_SCALE + (MAX_SCALE - MIN_SCALE) * easeInOutSine(progress);
      phaseCaption = status === "paused" ? "Paused — resume when ready" : "Breathe in slowly...";
    } else {
      const progress = (cyclePosition - INHALE_SECONDS) / EXHALE_SECONDS;
      phaseLabel = "EXHALE";
      countdown = Math.max(1, Math.ceil(CYCLE_SECONDS - cyclePosition));
      bubbleScale = MAX_SCALE - (MAX_SCALE - MIN_SCALE) * easeInOutSine(progress);
      phaseCaption = status === "paused" ? "Paused — resume when ready" : "Release gently...";
    }
  } else if (status === "completed") {
    phaseLabel = "DONE";
    countdown = 0;
    bubbleScale = REST_SCALE;
    phaseCaption = "Session complete";
  }

  return (
    <div className="container">
      <header className="dashboard-header">
        <div className="dashboard-header-copy">
          <span className="badge badge--sage">Mindful Break</span>
          <h1>Mini Games</h1>
          <p className="page-subtitle">
            Take a mindful break with small interactive experiences.
          </p>
        </div>
      </header>

      <div className="mini-games-stack">
      <section
        className="card card--elevated breathing-card"
        aria-labelledby="breathing-bubbles-heading"
      >
        <div className="breathing-meta">
          <span id="breathing-bubbles-heading" className="badge badge--sage">
            Breathing Bubbles
          </span>
          <span className="breathing-timer" aria-label="Time remaining">
            {formatTime(remainingSessionSeconds)} remaining
          </span>
        </div>

        <div
          className="breathing-progress-track"
          role="progressbar"
          aria-label="1-minute breathing session progress"
          aria-valuemin={0}
          aria-valuemax={60}
          aria-valuenow={Math.round(elapsedSeconds)}
        >
          <div
            className="breathing-progress-fill"
            style={{ width: `${sessionProgressPct}%` }}
          />
        </div>

        <div className="breathing-stage" aria-hidden="false">
          <div className="breathing-ring" aria-hidden="true" />
          <div
            className={`breathing-bubble${status === "paused" ? " is-paused" : ""}`}
            style={{ transform: `scale(${bubbleScale.toFixed(3)})` }}
            aria-hidden="true"
          />
          <div className="breathing-center-copy">
            <p className="breathing-phase" aria-live="polite">
              {phaseLabel}
            </p>
            {(status === "running" || status === "paused") && (
              <p className="breathing-countdown">{countdown}</p>
            )}
            <p className="breathing-caption">{phaseCaption}</p>
          </div>
        </div>

        {status === "completed" && (
          <p className="feedback feedback--success breathing-completion" role="status">
            Wonderful job taking a mindful minute. Carry this sense of calm with you into the rest of your day.
          </p>
        )}

        <div className="breathing-controls">
          {status === "idle" && (
            <button type="button" className="btn btn--primary" onClick={handleStart}>
              Start
            </button>
          )}

          {status === "running" && (
            <>
              <button type="button" className="btn btn--secondary" onClick={handlePause}>
                Pause
              </button>
              <button type="button" className="btn btn--outline" onClick={handleRestart}>
                Restart
              </button>
            </>
          )}

          {status === "paused" && (
            <>
              <button type="button" className="btn btn--primary" onClick={handleResume}>
                Resume
              </button>
              <button type="button" className="btn btn--outline" onClick={handleRestart}>
                Restart
              </button>
            </>
          )}

          {status === "completed" && (
            <button type="button" className="btn btn--primary" onClick={handleRestart}>
              Restart
            </button>
          )}
        </div>
      </section>

      <MemoryMatch />
      </div>
    </div>
  );
}
