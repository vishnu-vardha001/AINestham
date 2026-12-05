import { useMemo, useState } from "react";
import { STR } from "./i18n.js";
import { LABS, SEMESTERS } from "./labsData.js";
import LabPlayer from "./LabPlayer.jsx";

const DONE_KEY = "nestham-class5-done";

function loadDone() {
  try {
    return JSON.parse(localStorage.getItem(DONE_KEY) || "{}");
  } catch {
    return {};
  }
}

export default function App() {
  const [lang, setLang] = useState("en");
  const [semester, setSemester] = useState(null);
  const [labId, setLabId] = useState(null);
  const [done, setDone] = useState(loadDone);
  const t = STR[lang];

  function complete(id) {
    const next = { ...done, [id]: true };
    setDone(next);
    localStorage.setItem(DONE_KEY, JSON.stringify(next));
  }

  function goHome() {
    if (labId) {
      setLabId(null);
      return;
    }
    setSemester(null);
  }

  const chrome = useMemo(
    () => ({ lang, t, setLang, goHome, complete }),
    [lang, t, done, labId]
  );

  const lab = labId ? LABS[labId] : null;
  const sem = SEMESTERS.find((row) => row.id === semester);

  const finished = Object.values(LABS).filter((lab) => done[lab.id]).length;
  const totalLabs = Object.keys(LABS).length;

  return (
    <div className="app">
      <header className="topbar">
        <button className="wordmark" type="button" onClick={() => { setLabId(null); setSemester(null); }}>
          <span className="seal" aria-hidden="true">5</span>
          <span>
            <small>{t.brand}</small>
            <strong>{t.classLabs}</strong>
          </span>
        </button>
        <div className="langbar" role="group" aria-label="Language">
          {[
            ["en", "English"],
            ["te", "తెలుగు"],
            ["hi", "हिन्दी"],
          ].map(([id, label]) => (
            <button key={id} className={lang === id ? "on" : ""} type="button" onClick={() => setLang(id)} aria-pressed={lang === id}>
              {label}
            </button>
          ))}
        </div>
      </header>
      {!semester && <Home t={t} lang={lang} done={done} finished={finished} totalLabs={totalLabs} onOpen={setSemester} />}
      {semester && !lab && <SemesterPage t={t} lang={lang} sem={sem} done={done} onOpen={setLabId} onBack={() => setSemester(null)} />}
      {lab && <LabPlayer lab={lab} chrome={chrome} />}
    </div>
  );
}

function Home({ t, lang, done, finished, totalLabs, onOpen }) {
  return (
    <main className="wrap page">
      <section className="hero">
        <div>
          <p className="eyebrow">Environmental Studies · Our World</p>
          <h1>{t.choose}</h1>
          <p className="lede">{t.introTitle}</p>
          <ol className="path">
            {t.steps.map((label, index) => (
              <li key={label}><span>{index + 1}</span>{label}</li>
            ))}
          </ol>
        </div>
        <div className="hero-stat">
          <strong>{finished}</strong>
          <span>{t.done(finished, totalLabs)}</span>
          <p>{t.introBody}</p>
        </div>
      </section>
      <div className="sem-grid">
        {SEMESTERS.map((sem) => {
          const total = sem.labs.length;
          const count = sem.labs.filter((id) => done[id]).length;
          const pct = Math.round((count / total) * 100);
          return (
            <button key={sem.id} className={`sem-card ${sem.id}`} type="button" onClick={() => onOpen(sem.id)}>
              <span className="sem-no">{sem.mark}</span>
              <span className="meta">{t.class5}</span>
              <h2>{sem.title[lang] || sem.title.en}</h2>
              <p>{sem.blurb[lang] || sem.blurb.en}</p>
              <div className="meter" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
              <div className="foot">
                <span>{t.done(count, total)}</span>
                <span className="go">{t.start}</span>
              </div>
            </button>
          );
        })}
      </div>
    </main>
  );
}

function SemesterPage({ t, lang, sem, done, onOpen, onBack }) {
  return (
    <main className="wrap page">
      <button className="back" type="button" onClick={onBack}>{t.allSubjects || "Semesters"}</button>
      <div className="page-head">
        <div>
          <h1>{t.chooseLab || t.choose}</h1>
          <p className="sub">{sem.title[lang] || sem.title.en} · {sem.labs.length} labs</p>
        </div>
        <p className="page-note">{sem.blurb[lang] || sem.blurb.en}</p>
      </div>
      <div className="lab-grid">
        {sem.labs.map((id, index) => {
          const lab = LABS[id];
          return (
            <button key={id} className={`lab-tile ${done[id] ? "done" : ""}`} type="button" onClick={() => onOpen(id)}>
              <span className="num">{String(index + 1).padStart(2, "0")}</span>
              <span className="meta">{lab.topic}</span>
              <h2>{lab.nick}</h2>
              <p>{lab.blurb}</p>
              <span className="go">{done[id] ? "Done" : t.start}</span>
            </button>
          );
        })}
      </div>
    </main>
  );
}
