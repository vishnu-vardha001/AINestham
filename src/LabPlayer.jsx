import { useState } from "react";
import Stepper from "./Stepper.jsx";
import TryBoard from "./TryBoard.jsx";
import DigestTry from "./DigestTry.jsx";
import PlantGrowth from "./PlantGrowth.jsx";
import RoadSafety from "./RoadSafety.jsx";
import LabStage from "./stage/LabStage.jsx";
import TopicScene from "./stage/TopicScene.jsx";

export default function LabPlayer({ lab, chrome }) {
  if (lab.special === "plant") return <PlantGrowth chrome={chrome} />;
  if (lab.special === "road") return <RoadSafety chrome={chrome} />;
  return <GenericLab lab={lab} chrome={chrome} />;
}

function GenericLab({ lab, chrome }) {
  const { t, goHome, complete } = chrome;
  const [step, setStep] = useState(0);
  const [unlocked, setUnlocked] = useState(0);
  const [guess, setGuess] = useState(null);
  const [locked, setLocked] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [doneQuiz, setDoneQuiz] = useState(false);
  const [play, setPlay] = useState({});

  function go(next) {
    setUnlocked((u) => Math.max(u, next));
    setStep(next);
  }

  const item = lab.quiz[qIndex];

  function answer(index) {
    if (picked !== null || doneQuiz) return;
    setPicked(index);
    if (index === item.a) setScore((n) => n + 1);
  }

  function nextQ() {
    if (picked === null) return;
    if (qIndex >= lab.quiz.length - 1) {
      setDoneQuiz(true);
      complete(lab.id);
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
          <h1>{lab.nick}</h1>
          <p className="topic">{lab.topic} · {lab.title}</p>
        </div>
        <Stepper t={t} step={step} unlocked={unlocked} onStep={setStep} />
      </div>

      <section className="canvas">
        {lab.id !== "climate" && lab.id !== "organs" && lab.id !== "world" && lab.id !== "helpers" && lab.id !== "water" && lab.id !== "space" && lab.id !== "clothes" && (
          <LabStage
            night={lab.id === "space"}
            camera={lab.id === "organs" ? [2.2, 1.5, 5.6] : lab.id === "space" ? [0, 1.4, 6.8] : lab.id === "water" ? [2.6, 2.2, 6.2] : [4.6, 2.8, 5.4]}
            lookAt={lab.id === "organs" ? [0, 1.05, 0] : [0, 0.7, 0]}
          >
            <TopicScene
              labId={lab.id}
              play={play}
              onOrgan={(id) => window.dispatchEvent(new CustomEvent("organ-tap", { detail: id }))}
              onTap={(detail) => window.dispatchEvent(new CustomEvent("lab-tap", { detail }))}
            />
          </LabStage>
        )}
        {lab.id === "organs" && step !== 1 && (
          <div className="digest-hero">
            <div className="digest-stage">
              <img className="digest-body" src="/labs/body-digest.webp" alt="Journey of food inside the body" />
              <img className="food-waiting" src="/labs/food-rice.webp" alt="Rice" />
            </div>
          </div>
        )}
        {lab.id === "water" && step !== 1 && (
          <div className="waste-hero tap-hero">
            <figure>
              <img src="/labs/tap-drip.webp" alt={t.tapDrip} />
              <figcaption>{t.tapDrip}</figcaption>
            </figure>
            <figure>
              <img src="/labs/tap-shut.webp" alt={t.tapShut} />
              <figcaption>{t.tapShut}</figcaption>
            </figure>
          </div>
        )}
        {lab.id === "space" && step !== 1 && (
          <div className="waste-hero planet-hero">
            <figure>
              <img src="/labs/sun.webp" alt={t.sunLabel} />
              <figcaption>{t.sunLabel}</figcaption>
            </figure>
            {lab.try.items.map((place) => (
              <figure key={place.id}>
                <img src={place.image} alt={place.label} />
                <figcaption>{place.label}</figcaption>
              </figure>
            ))}
          </div>
        )}
        {lab.id === "helpers" && step !== 1 && (
          <div className="waste-hero vehicle-hero">
            {lab.try.places.map((place) => (
              <figure key={place.id}>
                <img src={place.image} alt={place.label} />
                <figcaption>{place.label}</figcaption>
              </figure>
            ))}
          </div>
        )}
        {lab.id === "world" && step !== 1 && (
          <div className="waste-hero vehicle-hero">
            {lab.try.bins.map((bin) => (
              <figure key={bin.id}>
                <img src={bin.image} alt={bin.label} />
                <figcaption>{bin.label}</figcaption>
              </figure>
            ))}
          </div>
        )}
        {lab.id === "clothes" && step !== 1 && (
          <div className="waste-hero tap-hero">
            {lab.try.bins.map((bin) => (
              <figure key={bin.id}>
                <img src={bin.image} alt={bin.label} />
                <figcaption>{bin.label}</figcaption>
              </figure>
            ))}
          </div>
        )}
        {lab.id === "climate" && step !== 1 && (
          <div className="waste-hero">
            {lab.try.bins.map((bin) => (
              <figure key={bin.id}>
                <img src={bin.image} alt={bin.label} />
                <figcaption>{bin.label}</figcaption>
              </figure>
            ))}
          </div>
        )}
        {step === 0 && (
          <div className="panel">
            <div className="banner-soft">{t.guessHint}</div>
            <p className="q">{lab.guess.q}</p>
            <div className="choices">
              {lab.guess.opts.map((label, index) => (
                <button
                  key={label}
                  className={`choice ${guess === index ? "on" : ""} ${locked && index === lab.guess.correct ? "ok" : ""} ${locked && guess === index && index !== lab.guess.correct ? "bad" : ""}`}
                  type="button"
                  onClick={() => !locked && setGuess(index)}
                >
                  {label}
                </button>
              ))}
            </div>
            <button className="lock" type="button" disabled={guess === null || locked} onClick={() => { setLocked(true); setUnlocked((u) => Math.max(u, 1)); }}>{t.lock}</button>
            {locked && <p className="tiny">{lab.guess.hint}</p>}
            {locked && <button className="lock" type="button" onClick={() => go(1)}>{t.nextTry}</button>}
          </div>
        )}

        {step === 1 && (
          <>
            {lab.try.kind === "digest" ? (
              <DigestTry onProgress={setPlay} t={t} />
            ) : (
              <TryBoard spec={lab.try} onProgress={setPlay} t={t} />
            )}
            <div className="panel">
              <button className="lock" type="button" onClick={() => go(2)}>{t.nextWhy}</button>
            </div>
          </>
        )}

        {step === 2 && (
          <div className="why">
            <h2>{t.whyHeading}</h2>
            <ul>{lab.why.map((line) => <li key={line}>{line}</li>)}</ul>
            <button className="lock" type="button" onClick={() => go(3)}>{t.nextQuiz}</button>
          </div>
        )}

        {step === 3 && (
          <div className="panel">
            {!doneQuiz ? (
              <>
                <p className="tiny">{t.questionN(qIndex + 1, lab.quiz.length)}</p>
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
                  {qIndex === lab.quiz.length - 1 ? t.finish : t.qNext}
                </button>
              </>
            ) : (
              <div className="badge">
                <p className="score">{t.score(score, lab.quiz.length)}</p>
                <h2>{lab.title}</h2>
                <p>{t.labFinished}</p>
                <button className="ghost" type="button" onClick={() => { setQIndex(0); setScore(0); setPicked(null); setDoneQuiz(false); }}>{t.tryAgain}</button>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
