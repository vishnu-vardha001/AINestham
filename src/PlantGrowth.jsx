import { useEffect, useState } from "react";
import Stepper from "./Stepper.jsx";
import LabStage from "./stage/LabStage.jsx";
import PlantScene from "./stage/PlantScene.jsx";

const DAYS = [1, 3, 7, 10, 14];
const LOG = "nestham-plant-log";

const emptyLog = () => Object.fromEntries(DAYS.map((day) => [day, { height: "", note: "" }]));

function loadLog() {
  try {
    return { ...emptyLog(), ...(JSON.parse(localStorage.getItem(LOG) || "null") || {}) };
  } catch {
    return emptyLog();
  }
}

function simulatedHeight(day, water, compost, light) {
  if (day === 1 || water === "unset" || water === "none") return 0;
  const base = { 3: 1.5, 7: 4.5, 10: 8, 14: 12 }[day];
  let height = base;
  if (water === "flood") height *= 0.35;
  if (light === "dark") height *= 0.4;
  if (light === "none") height *= 0.7;
  if (compost === "little") height *= 1.25;
  if (compost === "much") height *= 0.5;
  return Math.round(height * 10) / 10;
}

function plantLook(water, compost, light, day) {
  if (day === 1 || water === "unset" || water === "none") {
    return { stem: 8, leaf: "#8d6b45", wilt: water === "none" ? 16 : 0, sprout: false };
  }
  const height = simulatedHeight(day, water, compost, light);
  const stem = Math.min(150, 18 + height * 10);
  let leaf = "#2f9e4f";
  if (compost === "much") leaf = "#c6b03a";
  if (light === "dark") leaf = "#d7e2a8";
  if (water === "flood") leaf = "#6a8f4a";
  return { stem, leaf, wilt: water === "flood" ? 18 : 0, sprout: true };
}

const MESSAGES = {
  right: "A suitable amount of water helps the seed germinate and the plant grow.",
  none: "Seeds need water to germinate. Without enough water, growth is prevented or slowed.",
  flood: "Too much water can fill the air spaces in soil. Roots need air as well as water.",
  little: "A little compost adds nutrients. The seed can still germinate without compost, using stored food.",
  much: "Too much fertilizer can harm a plant. More is not always better.",
  nocompost: "No compost was added. The seed can still germinate using food stored inside it.",
  sun: "Plants use sunlight to make their food. Suitable light helps a seedling grow strong and green.",
  dark: "Without suitable light the plant cannot grow healthily. It may stay pale and weak.",
};

const QUIZ = [
  { q: "What does a seed need first to germinate?", opts: ["A little water", "Only darkness", "Unlimited fertilizer"], a: 0 },
  { q: "Why can too much water harm a plant?", opts: ["Roots also need air", "The sun becomes hotter", "The pot becomes too light"], a: 0 },
  { q: "Is compost required for a seed to germinate?", opts: ["Yes, always", "No. The seed has stored food", "Only if it is dark"], a: 1 },
  { q: "What does sunlight help the plant do?", opts: ["Make its food", "Turn into a seed again", "Stop growing"], a: 0 },
];

export default function PlantGrowth({ chrome }) {
  const { t, goHome, complete } = chrome;
  const [step, setStep] = useState(0);
  const [unlocked, setUnlocked] = useState(0);
  const [guess, setGuess] = useState(null);
  const [locked, setLocked] = useState(false);
  const [water, setWater] = useState("unset");
  const [compost, setCompost] = useState("unset");
  const [light, setLight] = useState("none");
  const [day, setDay] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [note, setNote] = useState(t.buddyHello);
  const [tone, setTone] = useState("");
  const [log, setLog] = useState(loadLog);
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [doneQuiz, setDoneQuiz] = useState(false);

  const look = plantLook(water, compost, light, day);
  const height = simulatedHeight(day, water, compost, light);
  const healthy = water === "right" && light === "sun" && compost !== "much" && day === 14;
  const sky = light === "dark";

  useEffect(() => localStorage.setItem(LOG, JSON.stringify(log)), [log]);
  useEffect(() => setNote(t.buddyHello), [t.buddyHello]);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => {
      setDay((current) => {
        const index = DAYS.indexOf(current);
        if (index >= DAYS.length - 1) {
          setPlaying(false);
          return current;
        }
        return DAYS[index + 1];
      });
    }, 900);
    return () => clearInterval(timer);
  }, [playing]);

  function say(key) {
    setNote(MESSAGES[key]);
    setTone(key === "right" || key === "little" || key === "sun" || key === "nocompost" ? "good" : "bad");
  }

  function go(next) {
    setUnlocked((u) => Math.max(u, next));
    setStep(next);
  }

  function lockGuess() {
    if (guess === null) return;
    setLocked(true);
    setUnlocked((u) => Math.max(u, 1));
  }

  const item = QUIZ[qIndex];

  function answer(index) {
    if (picked !== null || doneQuiz) return;
    setPicked(index);
    if (index === item.a) setScore((n) => n + 1);
  }

  function nextQ() {
    if (picked === null) return;
    if (qIndex >= QUIZ.length - 1) {
      setDoneQuiz(true);
      complete("agriculture");
      return;
    }
    setQIndex((n) => n + 1);
    setPicked(null);
  }

  return (
    <main className="wrap">
      <div className="lab-top">
        <div>
          <button className="back" type="button" onClick={goHome}>{t.allLabs}</button>
          <h1>{t.plantsName}</h1>
          <p className="topic">{t.plantsTopic} · {t.class5}</p>
        </div>
        <Stepper t={t} step={step} unlocked={unlocked} onStep={setStep} />
      </div>

      <section className="canvas">
        <LabStage night={sky}>
          <PlantScene water={water} compost={compost} light={light} day={day} height={height} sprout={look.sprout} leaf={look.leaf} wilt={look.wilt} />
        </LabStage>
        <p className="day-label">Day {day} · {height} cm</p>

        {step === 0 && (
          <div className="panel">
            <div className="banner-soft">{t.guessHint}</div>
            <p className="q">{t.plantGuess}</p>
            <div className="choices">
              {t.plantOpts.map((label, index) => (
                <button key={label} className={`choice ${guess === index ? "on" : ""} ${locked && index === t.plantCorrect ? "ok" : ""} ${locked && guess === index && index !== t.plantCorrect ? "bad" : ""}`} type="button" onClick={() => !locked && setGuess(index)}>
                  {label}
                </button>
              ))}
            </div>
            <button className="lock" type="button" disabled={guess === null || locked} onClick={lockGuess}>{t.lock}</button>
            {locked && <p className="tiny">{t.plantHint}</p>}
            {locked && <button className="lock" type="button" onClick={() => go(1)}>{t.nextTry}</button>}
          </div>
        )}

        {step === 1 && (
          <div className="panel">
            <div className="controls">
              <p className="q">{t.buddyHello}</p>
              <div className="row">
                <span className="label">Water</span>
                <button className={`pill ${water === "right" ? "on" : ""}`} type="button" onClick={() => { setWater("right"); setDay(1); say("right"); }}>A little water</button>
                <button className={`pill warn ${water === "none" ? "on" : ""}`} type="button" onClick={() => { setWater("none"); setDay(1); say("none"); }}>No water</button>
                <button className={`pill warn ${water === "flood" ? "on" : ""}`} type="button" onClick={() => { setWater("flood"); setDay(1); say("flood"); }}>Too much water</button>
              </div>
              <div className="row">
                <span className="label">Compost</span>
                <button className={`pill ${compost === "little" ? "on" : ""}`} type="button" onClick={() => { setCompost("little"); say("little"); }}>A little compost</button>
                <button className={`pill ${compost === "none" ? "on" : ""}`} type="button" onClick={() => { setCompost("none"); say("nocompost"); }}>No compost</button>
                <button className={`pill warn ${compost === "much" ? "on" : ""}`} type="button" onClick={() => { setCompost("much"); say("much"); }}>Too much fertilizer</button>
              </div>
              <div className="row">
                <span className="label">Light</span>
                <button className={`pill ${light === "sun" ? "on" : ""}`} type="button" onClick={() => { setLight("sun"); say("sun"); }}>Suitable sunlight</button>
                <button className={`pill warn ${light === "dark" ? "on" : ""}`} type="button" onClick={() => { setLight("dark"); say("dark"); }}>Keep in the dark</button>
              </div>
              <div className="row">
                <span className="label">Days</span>
                <button className="pill" type="button" onClick={() => { setPlaying(false); setDay((d) => DAYS[Math.max(0, DAYS.indexOf(d) - 1)]); }}>Previous</button>
                <button className={`pill ${playing ? "on" : ""}`} type="button" onClick={() => setPlaying((v) => !v)}>{playing ? "Pause" : "Play growth"}</button>
                <button className="pill" type="button" onClick={() => { setPlaying(false); setDay((d) => DAYS[Math.min(DAYS.length - 1, DAYS.indexOf(d) + 1)]); }}>Next day</button>
                <button className="pill" type="button" onClick={() => { setWater("unset"); setCompost("unset"); setLight("none"); setDay(1); setPlaying(false); setNote(t.buddyHello); setTone(""); }}>Reset</button>
              </div>
              <div className={`feedback ${tone}`}>{note}</div>
              <button className="lock" type="button" onClick={() => go(2)}>{t.nextWhy}</button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="why">
            <h2>{t.whyTitle}</h2>
            <ul>{t.whyBody.map((line) => <li key={line}>{line}</li>)}</ul>
            <button className="lock" type="button" onClick={() => go(3)}>{t.nextQuiz}</button>
          </div>
        )}

        {step === 3 && (
          <div className="panel">
            {!doneQuiz ? (
              <>
                <p className="tiny">Question {qIndex + 1} of {QUIZ.length}</p>
                <p className="q">{item.q}</p>
                <div className="choices">
                  {item.opts.map((opt, index) => (
                    <button key={opt} className={`choice ${picked === index ? "on" : ""} ${picked !== null && index === item.a ? "ok" : ""} ${picked === index && index !== item.a ? "bad" : ""}`} type="button" onClick={() => answer(index)}>
                      {opt}
                    </button>
                  ))}
                </div>
                <button className="lock" type="button" disabled={picked === null} onClick={nextQ}>
                  {qIndex === QUIZ.length - 1 ? t.finish : t.qNext}
                </button>
              </>
            ) : (
              <div className="badge">
                <p className="score">{t.score(score, QUIZ.length)}</p>
                <h2>{t.scientist}</h2>
                <p>{t.simNote}</p>
                <button className="ghost" type="button" onClick={() => { setQIndex(0); setScore(0); setPicked(null); setDoneQuiz(false); }}>{t.tryAgain}</button>
              </div>
            )}
          </div>
        )}
      </section>

      {healthy && step === 1 && (
        <div className="badge">
          <strong>{t.scientist}</strong>
          <p>{t.simNote}</p>
        </div>
      )}

      {step === 1 && (
        <section className="record">
          <h2>{t.recordTitle}</h2>
          <p className="tiny">{t.recordHint}</p>
          <table>
            <thead>
              <tr><th>{t.day}</th><th>{t.height}</th><th>{t.note}</th></tr>
            </thead>
            <tbody>
              {DAYS.map((itemDay) => (
                <tr key={itemDay}>
                  <td>{itemDay}</td>
                  <td>
                    <input aria-label={`${t.height} ${itemDay}`} value={log[itemDay].height} onChange={(e) => setLog((c) => ({ ...c, [itemDay]: { ...c[itemDay], height: e.target.value } }))} />
                  </td>
                  <td>
                    <textarea aria-label={`${t.note} ${itemDay}`} value={log[itemDay].note} onChange={(e) => setLog((c) => ({ ...c, [itemDay]: { ...c[itemDay], note: e.target.value } }))} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="ghost" type="button" onClick={() => { const blank = emptyLog(); setLog(blank); localStorage.setItem(LOG, JSON.stringify(blank)); }}>{t.clear}</button>
        </section>
      )}
    </main>
  );
}
