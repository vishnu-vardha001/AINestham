import { useEffect, useState } from "react";
import Stepper from "./Stepper.jsx";

const SIGN_DRAW = {
  stop: <StopSign />,
  noentry: <NoEntry />,
  crossing: <CrossingSign />,
  school: <SchoolSign />,
  nopark: <NoParking />,
  speed: <SpeedSign />,
};

export default function RoadSafety({ chrome }) {
  const { t, goHome, complete } = chrome;
  const [step, setStep] = useState(0);
  const [unlocked, setUnlocked] = useState(0);
  const [guess, setGuess] = useState(null);
  const [locked, setLocked] = useState(false);
  const [tab, setTab] = useState("cross");
  const [vehicle, setVehicle] = useState("red");
  const [walker, setWalker] = useState("wait");
  const [who, setWho] = useState("vehicles");
  const [choice, setChoice] = useState("");
  const [message, setMessage] = useState(t.roadHello);
  const [tone, setTone] = useState("");
  const [signId, setSignId] = useState("stop");
  const [quizPick, setQuizPick] = useState(null);
  const [found, setFound] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [doneQuiz, setDoneQuiz] = useState(false);

  useEffect(() => {
    setMessage(t.roadHello);
    setQuizPick(null);
  }, [t]);

  const shownVehicle = step === 0 ? "green" : vehicle;
  const shownWalker = step === 0 ? "wait" : walker;
  const signs = t.roadSigns;
  const sign = signs.find((item) => item.id === signId) || signs[0];
  const dangers = t.roadDangers;
  const quiz = t.roadQuiz;
  const safeCross = step !== 0 && choice === "cross" && walker === "walk" && vehicle === "red";
  const accident = step !== 0 && (choice === "run" || (choice === "cross" && !safeCross));
  const item = quiz[qIndex];

  function go(next) {
    setUnlocked((u) => Math.max(u, next));
    setStep(next);
  }

  function act(next) {
    setChoice(next);
    if (next === "run") {
      setWho("people");
      setTone("bad");
      setMessage(t.roadMsgRun);
      return;
    }
    if (next === "wait") {
      setTone("good");
      setMessage(t.roadMsgWaitSafe);
      return;
    }
    if (next === "check") {
      setTone("good");
      setMessage(walker === "walk" ? t.roadMsgWalkCheck : t.roadMsgWaitCheck);
      return;
    }
    setWho("people");
    const safe = walker === "walk" && vehicle === "red";
    setTone(safe ? "good" : "bad");
    setMessage(safe
      ? t.roadMsgSafeCross
      : vehicle === "green" || vehicle === "amber"
        ? t.roadMsgAccidentMove
        : t.roadMsgAccidentPed);
  }

  function answer(index) {
    if (picked !== null || doneQuiz) return;
    setPicked(index);
    if (index === item.a) setScore((n) => n + 1);
  }

  function nextQ() {
    if (picked === null) return;
    if (qIndex >= quiz.length - 1) {
      setDoneQuiz(true);
      complete("safety");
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
          <h1>{t.roadName}</h1>
          <p className="topic">{t.roadTopic} · {t.class5}</p>
        </div>
        <Stepper t={t} step={step} unlocked={unlocked} onStep={setStep} />
      </div>

      <section className="canvas">
        <PicturedStreet t={t} vehicle={shownVehicle} walker={shownWalker} accident={accident} safeCross={safeCross} choice={choice} />

        {step === 0 && (
          <div className="panel">
            <div className="banner-soft">{t.guessHint}</div>
            <p className="q">{t.roadGuess}</p>
            <div className="choices">
              {t.roadOpts.map((label, index) => (
                <button key={label} className={`choice ${guess === index ? "on" : ""} ${locked && index === t.roadCorrect ? "ok" : ""} ${locked && guess === index && index !== t.roadCorrect ? "bad" : ""}`} type="button" onClick={() => !locked && setGuess(index)}>
                  {label}
                </button>
              ))}
            </div>
            <button className="lock" type="button" disabled={guess === null || locked} onClick={() => { setLocked(true); setUnlocked((u) => Math.max(u, 1)); }}>{t.lock}</button>
            {locked && <p className="tiny">{t.roadHint}</p>}
            {locked && <button className="lock" type="button" onClick={() => go(1)}>{t.nextTry}</button>}
          </div>
        )}

        {step === 1 && (
          <>
            <div className="tabs">
              {[
                ["cross", t.roadTabCross],
                ["signs", t.roadTabSigns],
                ["detective", t.roadTabFind],
              ].map(([id, label]) => (
                <button key={id} className={tab === id ? "on" : ""} type="button" onClick={() => setTab(id)}>{label}</button>
              ))}
            </div>
            {tab === "cross" && (
              <div className="panel">
                <div className="controls">
                  <p className="q">{t.roadSetSignals}</p>
                  <div className="row pic-row">
                    <span className="label">{t.roadVehicleLight}</span>
                    {[
                      ["red", "/labs/light-red.webp", t.roadRedStop],
                      ["amber", "/labs/light-amber.webp", t.roadAmberWait],
                      ["green", "/labs/light-green.webp", t.roadGreenGo],
                    ].map(([color, src, label]) => (
                      <button key={color} className={`pic-signal ${vehicle === color ? "on" : ""}`} type="button" onClick={() => { setVehicle(color); setChoice(""); setMessage(color === "red" ? t.roadMsgRed : color === "amber" ? t.roadMsgAmber : t.roadMsgGreen); setTone(color === "red" ? "good" : ""); }}>
                        <img src={src} alt="" />
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="row pic-row">
                    <span className="label">{t.roadPeopleSignal}</span>
                    <button className={`pic-signal ${walker === "wait" ? "on" : ""}`} type="button" onClick={() => { setWalker("wait"); setChoice(""); setMessage(t.roadMsgWaitStand); setTone("good"); }}>
                      <img src="/labs/ped-wait.webp" alt="" />
                      {t.roadWait}
                    </button>
                    <button className={`pic-signal ${walker === "walk" ? "on" : ""}`} type="button" onClick={() => { setWalker("walk"); setChoice(""); setMessage(t.roadMsgWalkGo); setTone("good"); }}>
                      <img src="/labs/ped-walk.webp" alt="" />
                      {t.roadWalk}
                    </button>
                  </div>
                  <div className="row">
                    <span className="label">{t.roadWhoPasses}</span>
                    <button className={`pill ${who === "vehicles" && choice !== "run" && choice !== "cross" ? "on" : ""}`} type="button" onClick={() => { setWho("vehicles"); setChoice(""); setTone(vehicle === "green" ? "good" : ""); setMessage(vehicle === "green" ? t.roadMsgCarsGreen : t.roadMsgCarsWait); }}>{t.roadCarsGo}</button>
                    <button className={`pill ${choice === "cross" ? "on" : ""}`} type="button" onClick={() => act("cross")}>{t.roadChildAdult}</button>
                    <button className={`pill ${choice === "wait" ? "on" : ""}`} type="button" onClick={() => act("wait")}>{t.roadWaitPath}</button>
                    <button className={`pill warn ${choice === "run" ? "on" : ""}`} type="button" onClick={() => act("run")}>{t.roadRun}</button>
                  </div>
                  <div className={`feedback ${tone}`}>{message}</div>
                  <p className="tiny">{t.roadRule}</p>
                  <button className="lock" type="button" onClick={() => go(2)}>{t.nextWhy}</button>
                </div>
              </div>
            )}
            {tab === "signs" && (
              <>
                <div className="signs">
                  {signs.map((itemSign) => (
                    <button key={itemSign.id} className={`sign-card ${signId === itemSign.id ? "on" : ""}`} type="button" onClick={() => { setSignId(itemSign.id); setQuizPick(null); }}>
                      {SIGN_DRAW[itemSign.id]}
                      <strong>{itemSign.name}</strong>
                    </button>
                  ))}
                </div>
                <div className="quiz">
                  <p className="q">{sign.name}</p>
                  <p>{sign.meaning}</p>
                  <p className="tiny">{t.roadSignAsk}</p>
                  <div className="row">
                    {sign.options.map((label) => (
                      <button key={label} className={`pill ${quizPick === label ? "on" : ""}`} type="button" onClick={() => setQuizPick(label)}>{label}</button>
                    ))}
                  </div>
                  {quizPick && (
                    <div className={`feedback ${quizPick === sign.answer ? "good" : "bad"}`} style={{ marginTop: 10 }}>
                      {quizPick === sign.answer ? `${t.roadSignYes} ${sign.meaning}` : `${t.roadSignAgain} ${sign.meaning}`}
                    </div>
                  )}
                </div>
              </>
            )}
            {tab === "detective" && (
              <div className="panel">
                <div className="road-scene" style={{ minHeight: 280, borderRadius: 16, overflow: "hidden" }}>
                  <svg viewBox="0 0 760 390">
                    <rect x="0" y="150" width="760" height="120" fill="#4d5560" />
                    <rect x="40" y="210" width="90" height="36" rx="6" fill="#9aa3ad" />
                    <rect x="150" y="214" width="80" height="32" rx="6" fill="#7d8792" />
                    {[0, 1, 2, 3].map((stripe) => <rect key={stripe} x={300 + stripe * 18} y="156" width="10" height="108" fill="#fff" />)}
                    <circle cx="500" cy="300" r="14" fill="#e07a1a" />
                    <rect x="560" y="188" width="70" height="28" rx="6" fill="#d4534a" />
                    {dangers.map((spot) => (
                      <g key={spot.id} className="hot" onClick={() => setFound((current) => current.includes(spot.id) ? current : [...current, spot.id])}>
                        <circle cx={spot.x} cy={spot.y} r="18" fill={found.includes(spot.id) ? "#d4534a" : "#f0b429"} stroke="#10243a" />
                        <text x={spot.x} y={spot.y + 5} textAnchor="middle" fontSize="16" fontWeight="800" fill="#10243a">!</text>
                      </g>
                    ))}
                  </svg>
                </div>
                <p className="tiny">{t.roadFound(found.length, dangers.length)}</p>
                {dangers.filter((spot) => found.includes(spot.id)).map((spot) => (
                  <div key={spot.id} className="feedback bad" style={{ marginBottom: 8 }}>
                    <strong>{spot.title}.</strong> {spot.why}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {step === 2 && (
          <div className="why">
            <h2>{t.roadWhyTitle}</h2>
            <ul>{t.roadWhy.map((line) => <li key={line}>{line}</li>)}</ul>
            <button className="lock" type="button" onClick={() => go(3)}>{t.nextQuiz}</button>
          </div>
        )}

        {step === 3 && (
          <div className="panel">
            {!doneQuiz ? (
              <>
                <p className="tiny">{t.roadQuestion(qIndex + 1, quiz.length)}</p>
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
                <h2>{t.roadDoneTitle}</h2>
                <p>{t.roadDoneBody}</p>
                <button className="ghost" type="button" onClick={() => { setQIndex(0); setScore(0); setPicked(null); setDoneQuiz(false); }}>{t.tryAgain}</button>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

function PicturedStreet({ t, vehicle, walker, accident, safeCross, choice }) {
  const carsGo = (vehicle === "green" || vehicle === "amber") && !safeCross;
  const familyCross = choice === "cross";
  const people = choice === "run"
    ? { src: "/labs/boy-run-only.webp", pose: "run" }
    : familyCross
      ? { src: "/labs/people-walk-same.webp", pose: "cross" }
      : { src: "/labs/people-wait-only.webp", pose: "wait" };
  const carA = carsGo ? "/labs/car-go-left.webp?v=8" : "/labs/car-stop-left.webp?v=8";
  const carB = carsGo ? "/labs/car-go-left-2.webp?v=8" : "/labs/car-stop-left-2.webp?v=8";
  return (
    <div className="street-block">
      <div className={`street-stage ${accident ? "danger" : safeCross ? "safe" : ""}`}>
        <div className="street-scene">
          <img className="street-zebra" src="/labs/road-zebra.webp?v=7" alt="" />
          <img className={`street-car far ${carsGo ? "drive" : "halt"}`} src={carB} alt="" />
          <img className={`street-car near ${carsGo ? "drive" : "halt"}`} src={carA} alt="" />
          <img className={`street-people ${people.pose}`} src={`${people.src}?v=11`} alt="" />
        </div>
        <img className="street-light" src={`/labs/light-${vehicle}.webp?v=7`} alt="" />
        <img className="street-ped" src={walker === "walk" ? "/labs/ped-walk.webp?v=7" : "/labs/ped-wait.webp?v=7"} alt="" />
      </div>
      {accident && <div className="street-caption bad">{t.roadUnsafe}</div>}
      {safeCross && <div className="street-caption good">{t.roadSafe}</div>}
    </div>
  );
}

function StopSign() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <polygon points="24,6 56,6 74,24 74,56 56,74 24,74 6,56 6,24" fill="#d4534a" stroke="#fff" strokeWidth="3" />
      <text x="40" y="46" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800">STOP</text>
    </svg>
  );
}
function NoEntry() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="30" fill="#fff" stroke="#d4534a" strokeWidth="8" />
      <rect x="18" y="34" width="44" height="12" fill="#d4534a" />
    </svg>
  );
}
function CrossingSign() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <polygon points="40,8 72,68 8,68" fill="#fff" stroke="#d4534a" strokeWidth="4" />
      <circle cx="40" cy="40" r="4" fill="#10243a" />
      <path d="M40 44 v12 M34 50 h12" stroke="#10243a" strokeWidth="3" />
    </svg>
  );
}
function SchoolSign() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <polygon points="40,8 72,68 8,68" fill="#fff" stroke="#d4534a" strokeWidth="4" />
      <circle cx="32" cy="42" r="4" fill="#10243a" />
      <circle cx="48" cy="44" r="3" fill="#10243a" />
      <path d="M32 46 v10 M48 47 v8" stroke="#10243a" strokeWidth="2" />
    </svg>
  );
}
function NoParking() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="30" fill="#1f6feb" stroke="#d4534a" strokeWidth="6" />
      <path d="M24 56 L56 24" stroke="#d4534a" strokeWidth="6" />
      <text x="40" y="48" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="800">P</text>
    </svg>
  );
}
function SpeedSign() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="30" fill="#fff" stroke="#d4534a" strokeWidth="6" />
      <text x="40" y="48" textAnchor="middle" fill="#10243a" fontSize="22" fontWeight="800">30</text>
    </svg>
  );
}
