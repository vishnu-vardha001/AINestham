import { useState } from "react";
import Stepper from "./Stepper.jsx";

const SIGNS = [
  { id: "stop", name: "STOP", meaning: "Come to a complete stop. Look, and go only when the way is clear.", draw: <StopSign /> },
  { id: "noentry", name: "NO ENTRY", meaning: "Vehicles must not enter from this side.", draw: <NoEntry /> },
  { id: "crossing", name: "PEDESTRIAN CROSSING", meaning: "People may be crossing. Use the zebra crossing.", draw: <CrossingSign /> },
  { id: "school", name: "SCHOOL AHEAD", meaning: "Be alert. Children may be nearby.", draw: <SchoolSign /> },
  { id: "nopark", name: "NO PARKING", meaning: "Vehicles must not park here.", draw: <NoParking /> },
  { id: "speed", name: "SPEED LIMIT", meaning: "Do not drive faster than the number on the sign. This sign says 30.", draw: <SpeedSign /> },
];

const SIGN_QUIZ = {
  stop: { options: ["Come to a complete stop", "Park here", "Drive faster"], answer: "Come to a complete stop" },
  noentry: { options: ["Vehicles must not enter", "School ahead", "Hospital nearby"], answer: "Vehicles must not enter" },
  crossing: { options: ["People may cross here", "No parking", "Speed limit"], answer: "People may cross here" },
  school: { options: ["Hospital nearby", "School ahead", "No entry"], answer: "School ahead" },
  nopark: { options: ["No parking", "Stop and go", "Pedestrian crossing"], answer: "No parking" },
  speed: { options: ["Do not go faster than 30", "No entry", "School ahead"], answer: "Do not go faster than 30" },
};

const DANGERS = [
  { id: "gap", x: 150, y: 250, title: "Crossing between parked vehicles", why: "Drivers cannot see a person stepping out between parked vehicles. Cross at the zebra crossing instead." },
  { id: "play", x: 470, y: 300, title: "Playing near the road", why: "A ball can roll into traffic. Play away from the road." },
  { id: "ignore", x: 330, y: 168, title: "Ignoring the pedestrian signal", why: "A green light for vehicles is not permission for people to cross. Wait for the walking symbol." },
  { id: "away", x: 620, y: 230, title: "Crossing away from the zebra crossing", why: "The zebra crossing is the place set aside for people." },
];

const QUIZ = [
  { q: "The vehicle signal is red. What must vehicles do?", opts: ["Stop", "Speed up", "Park on the crossing"], a: 0, why: "Red means stop." },
  { q: "The vehicle signal is green, and the pedestrian signal still shows a standing person. What should you do?", opts: ["Run across now", "Wait for the walking symbol and check the road", "Cross because vehicles have green"], a: 1, why: "A green light for vehicles does not mean people may cross." },
  { q: "Amber is showing. What does it mean?", opts: ["Go faster before it turns red", "Caution. Be ready to stop. Do not rush.", "Park here"], a: 1, why: "Amber means caution. Be ready to stop." },
  { q: "Where should people cross?", opts: ["Between parked cars", "On the zebra crossing", "Anywhere the road looks empty"], a: 1, why: "Use the zebra crossing so drivers know where to expect people." },
];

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

  const shownVehicle = step === 0 ? "green" : vehicle;
  const shownWalker = step === 0 ? "wait" : walker;
  const sign = SIGNS.find((item) => item.id === signId);
  const safeCross = step !== 0 && choice === "cross" && walker === "walk" && vehicle === "red";
  const accident = step !== 0 && (choice === "run" || (choice === "cross" && !safeCross));
  const item = QUIZ[qIndex];

  function go(next) {
    setUnlocked((u) => Math.max(u, next));
    setStep(next);
  }

  function act(next) {
    setChoice(next);
    if (next === "run") {
      setWho("people");
      setTone("bad");
      setMessage("Accident. Running into the road meets the vehicles. Wait for the walking symbol, and cross with an adult.");
      return;
    }
    if (next === "wait") {
      setTone("good");
      setMessage("Waiting is safe. Check the pedestrian signal. Cross only when it shows the walking person, vehicles have stopped, and an adult is with you.");
      return;
    }
    if (next === "check") {
      setTone("good");
      setMessage(walker === "walk"
        ? "The pedestrian signal shows a walking person. Still look both ways, make sure vehicles have stopped, and cross with an adult."
        : "The pedestrian signal says wait. A green light for vehicles does not give you permission to cross.");
      return;
    }
    setWho("people");
    const safe = walker === "walk" && vehicle === "red";
    setTone(safe ? "good" : "bad");
    setMessage(safe
      ? "The walking symbol is showing and the vehicles are stopped. The child walks on the zebra crossing with an adult."
      : vehicle === "green" || vehicle === "amber"
        ? "Accident. The vehicles are still moving. A green or amber light is for drivers. The child must wait."
        : "Accident. The signal for people is red. The child stepped onto the road and met a vehicle. Wait on the sidewalk.");
  }

  function answer(index) {
    if (picked !== null || doneQuiz) return;
    setPicked(index);
    if (index === item.a) setScore((n) => n + 1);
  }

  function nextQ() {
    if (picked === null) return;
    if (qIndex >= QUIZ.length - 1) {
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
        <RoadBoard vehicle={shownVehicle} walker={shownWalker} accident={accident} safeCross={safeCross} />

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
                ["cross", "Cross the road"],
                ["signs", "Road signs"],
                ["detective", "Find unsafe actions"],
              ].map(([id, label]) => (
                <button key={id} className={tab === id ? "on" : ""} type="button" onClick={() => setTab(id)}>{label}</button>
              ))}
            </div>
            {tab === "cross" && (
              <div className="panel">
                <div className="controls">
                  <p className="q">{t.roadHello}</p>
                  <div className="row">
                    <span className="label">Who crosses</span>
                    <button className={`pill ${who === "vehicles" ? "on" : ""}`} type="button" onClick={() => { setWho("vehicles"); setChoice(""); setTone(vehicle === "green" ? "good" : ""); setMessage(vehicle === "green" ? "Vehicles are selected. The green light lets the cars move. The person stays on the sidewalk." : "Vehicles are selected. The cars stay still until the light is green."); }}>Vehicles</button>
                    <button className={`pill ${who === "people" ? "on" : ""}`} type="button" onClick={() => { setWho("people"); setChoice(""); const safe = walker === "walk" && vehicle === "red"; setTone(safe ? "good" : "bad"); setMessage(safe ? "A person is selected. The walking symbol is on and the cars have stopped, so the person walks on the zebra crossing." : "A person is selected. The person stays on the sidewalk until the walking symbol is on and the vehicle light is red."); }}>A person</button>
                  </div>
                  <div className="row">
                    <span className="label">Vehicles</span>
                    {["red", "amber", "green"].map((color) => (
                      <button key={color} className={`pill ${vehicle === color ? "on" : ""}`} type="button" onClick={() => { setVehicle(color); setChoice(""); setMessage(signalLesson(color)); setTone(color === "red" ? "good" : ""); }}>
                        {color === "red" ? "Red · stop" : color === "amber" ? "Amber · slow" : "Green · go"}
                      </button>
                    ))}
                  </div>
                  <div className="row">
                    <span className="label">People</span>
                    <button className={`pill ${walker === "wait" ? "on" : ""}`} type="button" onClick={() => { setWalker("wait"); setChoice(""); setMessage("The standing person means wait. Do not start crossing."); setTone("good"); }}>Wait symbol</button>
                    <button className={`pill ${walker === "walk" ? "on" : ""}`} type="button" onClick={() => { setWalker("walk"); setChoice(""); setMessage("The walking person means you may start to cross if vehicles have stopped. Still look both ways and walk with an adult."); setTone("good"); }}>Walk symbol</button>
                  </div>
                  <div className="row">
                    <span className="label">You</span>
                    <button className={`pill ${choice === "wait" ? "on" : ""}`} type="button" onClick={() => act("wait")}>Wait</button>
                    <button className={`pill ${choice === "check" ? "on" : ""}`} type="button" onClick={() => act("check")}>Check the pedestrian signal</button>
                    <button className={`pill ${choice === "cross" ? "on" : ""}`} type="button" onClick={() => act("cross")}>Cross with an adult</button>
                    <button className={`pill warn ${choice === "run" ? "on" : ""}`} type="button" onClick={() => act("run")}>Run across</button>
                  </div>
                  <div className={`feedback ${tone}`}>{message}</div>
                  <button className="lock" type="button" onClick={() => go(2)}>{t.nextWhy}</button>
                </div>
              </div>
            )}
            {tab === "signs" && (
              <>
                <div className="signs">
                  {SIGNS.map((itemSign) => (
                    <button key={itemSign.id} className={`sign-card ${signId === itemSign.id ? "on" : ""}`} type="button" onClick={() => { setSignId(itemSign.id); setQuizPick(null); }}>
                      {itemSign.draw}
                      <strong>{itemSign.name}</strong>
                    </button>
                  ))}
                </div>
                <div className="quiz">
                  <p className="q">{sign.name}</p>
                  <p>{sign.meaning}</p>
                  <p className="tiny">What does this sign mean?</p>
                  <div className="row">
                    {SIGN_QUIZ[sign.id].options.map((label) => (
                      <button key={label} className={`pill ${quizPick === label ? "on" : ""}`} type="button" onClick={() => setQuizPick(label)}>{label}</button>
                    ))}
                  </div>
                  {quizPick && (
                    <div className={`feedback ${quizPick === SIGN_QUIZ[sign.id].answer ? "good" : "bad"}`} style={{ marginTop: 10 }}>
                      {quizPick === SIGN_QUIZ[sign.id].answer ? `Yes. ${sign.meaning}` : `Look again. ${sign.meaning}`}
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
                    {DANGERS.map((spot) => (
                      <g key={spot.id} className="hot" onClick={() => setFound((current) => current.includes(spot.id) ? current : [...current, spot.id])}>
                        <circle cx={spot.x} cy={spot.y} r="18" fill={found.includes(spot.id) ? "#d4534a" : "#f0b429"} stroke="#10243a" />
                        <text x={spot.x} y={spot.y + 5} textAnchor="middle" fontSize="16" fontWeight="800" fill="#10243a">!</text>
                      </g>
                    ))}
                  </svg>
                </div>
                <p className="tiny">{found.length} of {DANGERS.length} unsafe actions found.</p>
                {DANGERS.filter((spot) => found.includes(spot.id)).map((spot) => (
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
                <p className="tiny">Question {qIndex + 1} of {QUIZ.length}</p>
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
                  {qIndex === QUIZ.length - 1 ? t.finish : t.qNext}
                </button>
              </>
            ) : (
              <div className="badge">
                <p className="score">{t.score(score, QUIZ.length)}</p>
                <h2>You finished Road Safety Explorer</h2>
                <p>You practised signals, the walking symbol, the zebra crossing, and road signs. Cross with an adult. Never run into the road.</p>
                <button className="ghost" type="button" onClick={() => { setQIndex(0); setScore(0); setPicked(null); setDoneQuiz(false); }}>{t.tryAgain}</button>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

function signalLesson(color) {
  if (color === "red") return "Red: the vehicles stop. A child still waits for the walking symbol.";
  if (color === "amber") return "Amber: the vehicles slow down and get ready to stop.";
  return "Green: the vehicles move faster. This light is for drivers, not for a child to cross.";
}

function RoadBoard({ vehicle, walker, accident, safeCross }) {
  const speed = vehicle === "green" ? "fast" : vehicle === "amber" ? "slow" : "stop";
  return (
    <div className={`road-board ${speed}`}>
      <svg viewBox="0 0 760 390" role="img" aria-label="A simple crossing with children and vehicles">
        <rect width="760" height="390" fill="#d7eef8" />
        <rect y="250" width="760" height="140" fill="#e7d7c3" />
        <rect y="132" width="760" height="150" fill="#5c6570" />
        {[0, 1, 2, 3, 4, 5].map((stripe) => (
          <rect key={stripe} x={300 + stripe * 28} y="148" width="16" height="118" fill="#f7f7f7" />
        ))}
        <g className="movers">
          {!accident && <Car x={36} y={158} color="#7eb6e0" />}
          {!accident && <Car x={210} y={158} color="#f2c14e" />}
          {!accident && <Car x={90} y={214} color="#ef8b6a" />}
        </g>
        {accident && <Car x={286} y={168} color="#d4534a" />}
        <Signal x={28} y={28} vehicle={vehicle} />
        <WalkerSignal x={668} y={36} walker={walker} />
        {safeCross && (
          <g>
            <StickPerson x={348} y={168} small />
            <StickPerson x={392} y={160} />
          </g>
        )}
        {accident && <StickPerson x={430} y={210} fallen />}
        {!safeCross && !accident && (
          <g>
            <StickPerson x={78} y={292} small />
            <StickPerson x={124} y={300} small />
            <StickPerson x={168} y={286} />
          </g>
        )}
        {accident && (
          <g>
            <circle cx={360} cy={118} r="22" fill="#fff" stroke="#b42318" strokeWidth="4" />
            <text x={360} y={124} textAnchor="middle" fill="#b42318" fontSize="16" fontWeight="800">!</text>
          </g>
        )}
      </svg>
      {accident && <div className="street-banner bad">Accident. The signal said stop. The child is hurt because they stepped into the road.</div>}
      {safeCross && <div className="street-banner good">The cars are stopped. The child crosses with an adult on the zebra crossing.</div>}
    </div>
  );
}

function StickPerson({ x, y, small = false, fallen = false }) {
  const scale = small ? 0.72 : 1;
  return (
    <g transform={`translate(${x} ${y}) rotate(${fallen ? -72 : 0}) scale(${scale})`} fill="#1b3a5c">
      <circle cx="0" cy="0" r="9" />
      <rect x="-8" y="10" width="16" height="22" rx="4" />
      <rect x="-16" y="12" width="7" height="16" rx="3" />
      <rect x="9" y="12" width="7" height="16" rx="3" />
      <rect x="-7" y="32" width="6" height="16" rx="3" />
      <rect x="1" y="32" width="6" height="16" rx="3" />
    </g>
  );
}

function Car({ x, y, color = "#7eb6e0" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="86" height="32" rx="8" fill={color} />
      <circle cx="18" cy="32" r="7" fill="#10243a" />
      <circle cx="66" cy="32" r="7" fill="#10243a" />
    </g>
  );
}

function Signal({ x, y, vehicle }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="18" y="0" width="8" height="92" fill="#10243a" />
      <rect width="44" height="92" rx="8" fill="#1b2430" />
      <circle cx="22" cy="20" r="10" fill={vehicle === "red" ? "#e24b4b" : "#5a3030"} />
      <circle cx="22" cy="46" r="10" fill={vehicle === "amber" ? "#f0b429" : "#5a4a28"} />
      <circle cx="22" cy="72" r="10" fill={vehicle === "green" ? "#3cba6a" : "#234232"} />
    </g>
  );
}

function WalkerSignal({ x, y, walker }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="54" height="70" rx="8" fill="#1b2430" />
      <text x="27" y="28" textAnchor="middle" fontSize="18" fill={walker === "wait" ? "#e24b4b" : "#5a3030"}>✋</text>
      <text x="27" y="54" textAnchor="middle" fontSize="18" fill={walker === "walk" ? "#3cba6a" : "#234232"}>🚶</text>
    </g>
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
