import { useEffect, useRef, useState } from "react";

const STOP_POS = {
  mouth: { x: 41.5, y: 22.5 },
  pipe: { x: 51, y: 36 },
  stomach: { x: 54.5, y: 51.5 },
  small: { x: 50, y: 66 },
  large: { x: 49, y: 80 },
};

const WAY = [
  { x: 41.5, y: 22.5 },
  { x: 46, y: 24 },
  { x: 51, y: 28 },
  { x: 51, y: 36 },
  { x: 51.5, y: 44 },
  { x: 54.5, y: 51.5 },
  { x: 52, y: 58 },
  { x: 50, y: 66 },
  { x: 50, y: 73 },
  { x: 49, y: 80 },
];

function posAt(t) {
  const u = Math.max(0, Math.min(1, t / 4));
  const scaled = u * (WAY.length - 1);
  const i = Math.min(WAY.length - 2, Math.floor(scaled));
  const f = scaled - i;
  return {
    x: WAY[i].x + (WAY[i + 1].x - WAY[i].x) * f,
    y: WAY[i].y + (WAY[i + 1].y - WAY[i].y) * f,
  };
}

function look(t) {
  if (t < 0.55) return "whole";
  if (t < 3.55) return "chewed";
  return "gone";
}

export default function DigestTry({ onProgress, t: copy }) {
  const STOPS = copy.digestStops.map((stop) => ({ ...stop, ...STOP_POS[stop.id] }));
  const [t, setT] = useState(-1);
  const [run, setRun] = useState(0);
  const frame = useRef(0);
  const sent = useRef(-2);
  const progress = useRef(onProgress);
  progress.current = onProgress;

  function send(step) {
    if (sent.current === step) return;
    sent.current = step;
    progress.current?.({ foodStep: step });
  }

  const eating = t >= 0;
  const index = eating ? Math.min(4, Math.round(t)) : -1;
  const food = eating ? posAt(t) : null;
  const here = index >= 0 ? STOPS[index] : null;
  const done = t >= 4;
  const form = eating ? look(t) : "whole";
  const fade = form === "gone" ? Math.max(0, (4 - t) / 0.45) : 1;
  const size = form === "whole" ? 36 : form === "chewed" ? 28 - Math.min(10, t * 2.2) : 16;

  function eat() {
    setT(0);
    send(0);
    setRun((n) => n + 1);
  }

  function reset() {
    setT(-1);
    setRun(0);
    send(-1);
  }

  useEffect(() => {
    if (!run) return undefined;
    const start = performance.now();
    const duration = 9000;
    function tick(now) {
      const next = Math.min(4, ((now - start) / duration) * 4);
      setT(next);
      send(Math.round(next));
      if (next < 4) frame.current = requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [run]);

  return (
    <div className="panel digest-panel">
      <p className="q">{copy.digestPrompt}</p>
      <p className="tiny">{copy.digestPath}</p>
      <div className="digest-flow">
        <div className="digest-stage">
          <img className="digest-body" src="/labs/body-digest.webp" alt="Person showing the journey of food" />
          {!eating && (
            <img className="food-waiting" src="/labs/food-rice.webp" alt="Rice ready to swallow" />
          )}
          {food && form !== "gone" && (
            <img
              className={`food-travelling ${form === "chewed" ? "chewed" : ""}`}
              src="/labs/food-rice.webp"
              alt={form === "whole" ? "Rice being swallowed" : "Chewed rice"}
              style={{ left: `${food.x}%`, top: `${food.y}%`, width: size, height: size, opacity: fade }}
            />
          )}
        </div>
        <ol className="digest-legend">
          {STOPS.map((stop, i) => (
            <li key={stop.id} className={index === i ? "on" : index > i ? "done" : ""}>
              <b>{stop.label}</b>
              {index === i ? ` — ${stop.why}` : ""}
            </li>
          ))}
        </ol>
      </div>
      <div className="row">
        <button className="lock" type="button" onClick={eat} disabled={eating && !done}>
          {done ? copy.digestAgain : eating ? copy.digestMoving : copy.digestEat}
        </button>
        <button className="ghost" type="button" onClick={reset}>{copy.reset}</button>
      </div>
      <p className="path-line">
        {STOPS.map((stop, i) => (
          <span key={stop.id} className={index === i ? "on" : index > i ? "done" : ""}>
            {index === i ? <i className="sent-dot" /> : null}
            {stop.label}{i < STOPS.length - 1 ? " → " : ""}
          </span>
        ))}
      </p>
      <div className={`feedback ${done ? "good" : ""}`}>
        {!eating && copy.digestStart}
        {eating && !done && here && `${here.label}: ${here.why}`}
        {done && copy.digestDone}
      </div>
    </div>
  );
}
