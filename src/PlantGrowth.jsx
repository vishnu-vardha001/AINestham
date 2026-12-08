import { useEffect, useState } from "react";
import Stepper from "./Stepper.jsx";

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

const POT = {
  seed: "/labs/pot-seed.webp?v=2",
  healthy: "/labs/pot-healthy.webp?v=3",
  dry: "/labs/pot-dry.webp?v=2",
  flood: "/labs/pot-flood.webp?v=3",
  dark: "/labs/pot-dark.webp?v=3",
  yellow: "/labs/pot-yellow.webp?v=3",
};

function potPhoto(water, compost, light, day) {
  if (day === 1 || water === "unset") return POT.seed;
  if (water === "none") return POT.dry;
  if (light === "dark") return POT.dark;
  if (compost === "much") return POT.yellow;
  if (water === "flood") return POT.flood;
  return POT.healthy;
}

function potCaption(water, compost, light, day) {
  if (day === 1 || water === "unset") return "Day 1. The seed is in the soil.";
  if (water === "none") return "No water. The seed stays in dry soil.";
  if (light === "dark") return "Kept in the dark. The seedling is pale.";
  if (compost === "much") return "Too much fertilizer. The leaves turn yellow.";
  if (water === "flood") return "Too much water. The plant is weak.";
  return "A little water and light. The seedling is green.";
}

function buildPlantQuiz(water, compost, light) {
  const first = water === "none"
    ? { q: "In your trial you gave no water. What should the picture show?", opts: ["The seed stays in the soil", "A tall green plant", "A flower on day 1"], a: 0, why: "A seed needs water before it can germinate." }
    : water === "flood"
      ? { q: "In your trial the pot had too much water. Why is the plant weak?", opts: ["Roots also need air", "The pot became too light", "Sunlight turned off"], a: 0, why: "Standing water fills the air spaces in the soil." }
      : { q: "What does a seed need first to germinate?", opts: ["A little water", "Only darkness", "Unlimited fertilizer"], a: 0, why: "Water starts germination. The seed already has stored food." };
  const second = compost === "much"
    ? { q: "You added too much fertilizer. What can that do?", opts: ["Harm the plant and turn the leaves yellow", "Make a seed sprout with no water", "Replace sunlight"], a: 0, why: "More fertilizer is not always better." }
    : { q: "Is compost required for a seed to germinate?", opts: ["Yes, always", "No. The seed has stored food", "Only if it is dark"], a: 1, why: "Compost can help later. Germination uses food stored in the seed." };
  const third = light === "dark"
    ? { q: "You kept the pot in the dark. How does the seedling look?", opts: ["Pale and weak", "The strongest green", "It turns back into a seed"], a: 0, why: "A plant uses sunlight to make its food." }
    : { q: "What does sunlight help the plant do?", opts: ["Make its food", "Turn into a seed again", "Stop growing"], a: 0, why: "Suitable light helps a seedling grow strong and green." };
  const fourth = { q: "In a fair test, how many things should you change?", opts: ["One thing, so you can see what caused the change", "Every choice at once", "Nothing at all"], a: 0, why: "The left pot keeps good care. Your pot changes the trial." };
  return [first, second, third, fourth];
}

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
  const [prediction, setPrediction] = useState(null);
  const [quiz, setQuiz] = useState(() => buildPlantQuiz("unset", "unset", "none"));
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [doneQuiz, setDoneQuiz] = useState(false);

  const height = simulatedHeight(day, water, compost, light);
  const healthy = water === "right" && light === "sun" && compost !== "much" && day === 14;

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
    if (next === 3 && step !== 3) {
      setQuiz(buildPlantQuiz(water, compost, light));
      setQIndex(0);
      setPicked(null);
      setScore(0);
      setDoneQuiz(false);
    }
    setUnlocked((u) => Math.max(u, next));
    setStep(next);
  }

  function advanceDay() {
    const index = DAYS.indexOf(day);
    if (index >= DAYS.length - 1) return;
    if (!prediction) {
      setNote("Before the next day, predict: will your seed sprout, or stay a seed?");
      setTone("");
      return;
    }
    const next = DAYS[index + 1];
    const trialWater = water === "unset" ? "none" : water;
    const willSprout = simulatedHeight(next, trialWater, compost, light) > 0;
    const match = (prediction === "sprout") === willSprout;
    setPlaying(false);
    setDay(next);
    setPrediction(null);
    setTone(match ? "good" : "bad");
    setNote(match
      ? (willSprout ? "Your prediction matches the picture. With water, the seed can sprout." : "Your prediction matches the picture. Without water, the seed stays in the soil.")
      : (willSprout ? "Look at your pot. This trial has water, so the seed can sprout." : "Look at your pot. Without water, the seed does not sprout."));
  }

  function lockGuess() {
    if (guess === null) return;
    setLocked(true);
    setUnlocked((u) => Math.max(u, 1));
  }

  const item = quiz[qIndex];

  function answer(index) {
    if (picked !== null || doneQuiz) return;
    setPicked(index);
    if (index === item.a) setScore((n) => n + 1);
  }

  function nextQ() {
    if (picked === null) return;
    if (qIndex >= quiz.length - 1) {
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
        <Stepper t={t} step={step} unlocked={unlocked} onStep={go} />
      </div>

      <section className="canvas">
        {step === 1 ? (
          <div className="pot-pair">
            <figure>
              <img src={day === 1 ? POT.seed : POT.healthy} alt="Pot given a little water, a little compost, and sunlight" />
              <figcaption>Good care{day === 1 ? " · still a seed" : ` · Day ${day}`}</figcaption>
            </figure>
            <figure>
              <img src={potPhoto(water, compost, light, day)} alt={potCaption(water, compost, light, day)} />
              <figcaption>Your trial · {potCaption(water, compost, light, day)}</figcaption>
            </figure>
          </div>
        ) : (
          <figure className="pot-single">
            <img src={step === 0 ? POT.seed : potPhoto(water, compost, light, day)} alt={step === 0 ? "A neem seed in moist soil" : potCaption(water, compost, light, day)} />
          </figure>
        )}
        <p className="day-label">Day {day} · your trial {height} cm</p>
        {step === 1 && <div className={`feedback scene-note ${tone}`}>{note}</div>}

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
                <span className="label">Predict</span>
                <button className={`pill ${prediction === "sprout" ? "on" : ""}`} type="button" onClick={() => setPrediction("sprout")}>It will sprout</button>
                <button className={`pill ${prediction === "stay" ? "on" : ""}`} type="button" onClick={() => setPrediction("stay")}>It will stay a seed</button>
              </div>
              <div className="row">
                <span className="label">Days</span>
                <button className="pill" type="button" onClick={() => { setPlaying(false); setDay((d) => DAYS[Math.max(0, DAYS.indexOf(d) - 1)]); }}>Previous</button>
                <button className={`pill ${playing ? "on" : ""}`} type="button" onClick={() => setPlaying((v) => !v)}>{playing ? "Pause" : "Play growth"}</button>
                <button className="pill" type="button" onClick={advanceDay}>Next day</button>
                <button className="pill" type="button" onClick={() => { setWater("unset"); setCompost("unset"); setLight("none"); setDay(1); setPlaying(false); setPrediction(null); setNote(t.buddyHello); setTone(""); }}>Reset</button>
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
                <p className="tiny">Question {qIndex + 1} of {quiz.length}</p>
                <p className="q">{item.q}</p>
                <div className="choices">
                  {item.opts.map((opt, index) => (
                    <button key={opt} className={`choice ${picked === index ? "on" : ""} ${picked !== null && index === item.a ? "ok" : ""} ${picked === index && index !== item.a ? "bad" : ""}`} type="button" onClick={() => answer(index)}>
                      {opt}
                    </button>
                  ))}
                </div>
                {picked !== null && <div className={`feedback ${picked === item.a ? "good" : "bad"}`} style={{ marginTop: 10 }}>{item.why}</div>}
                <button className="lock" type="button" disabled={picked === null} onClick={nextQ}>
                  {qIndex === quiz.length - 1 ? t.finish : t.qNext}
                </button>
              </>
            ) : (
              <div className="badge">
                <p className="score">{t.score(score, quiz.length)}</p>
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
