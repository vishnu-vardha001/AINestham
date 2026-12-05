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

  return (
    <div className="app">
      <header className="bar">
        <button className="brand" type="button" onClick={() => { setLabId(null); setSemester(null); }}>
          <span className="kicker">{t.brand}</span>
          <strong>{t.classLabs}</strong>
        </button>
        <div className="langs" role="group" aria-label="Language">
          {[
            ["en", "EN"],
            ["te", "తె"],
            ["hi", "हि"],
          ].map(([id, label]) => (
            <button key={id} className={lang === id ? "on" : ""} type="button" onClick={() => setLang(id)} aria-pressed={lang === id}>
              {label}
            </button>
          ))}
        </div>
      </header>
      {!semester && <Home t={t} lang={lang} done={done} onOpen={setSemester} />}
      {semester && !lab && <SemesterPage t={t} lang={lang} sem={sem} done={done} onOpen={setLabId} onBack={() => setSemester(null)} />}
      {lab && <LabPlayer lab={lab} chrome={chrome} />}
    </div>
  );
}

function Home({ t, lang, done, onOpen }) {
  return (
    <main className="wrap page">
      <h1>{t.choose}</h1>
      <p className="sub">{t.class5} · Environmental Studies · Our World</p>
      <section className="banner">
        <div className="tag">{t.class5}</div>
        <h2>{t.introTitle}</h2>
        <p>{t.introBody}</p>
      </section>
      <div className="grid">
        {SEMESTERS.map((sem) => {
          const total = sem.labs.length;
          const count = sem.labs.filter((id) => done[id]).length;
          return (
            <button key={sem.id} className={`card ${sem.id === "sem2" ? "road" : ""}`} type="button" onClick={() => onOpen(sem.id)}>
              <span className="mark">{sem.mark}</span>
              <span className="meta">{t.class5}</span>
              <h2>{sem.title[lang] || sem.title.en}</h2>
              <p>{sem.blurb[lang] || sem.blurb.en}</p>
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
      <h1>{t.chooseLab || t.choose}</h1>
      <p className="sub">{sem.title[lang] || sem.title.en} · {sem.labs.length} labs</p>
      <section className="banner">
        <div className="tag">{t.class5}</div>
        <h2>{sem.blurb[lang] || sem.blurb.en}</h2>
        <p>{t.introBody}</p>
      </section>
      <div className="lab-list">
        {sem.labs.map((id, index) => {
          const lab = LABS[id];
          return (
            <button key={id} className={`lab-row ${done[id] ? "done" : ""}`} type="button" onClick={() => onOpen(id)}>
              <span className="num">{index + 1}</span>
              <div>
                <span className="meta">{lab.topic}</span>
                <h2>{lab.nick}</h2>
                <p>{lab.blurb}</p>
              </div>
              <span className="go">{done[id] ? "Done" : t.start}</span>
            </button>
          );
        })}
      </div>
    </main>
  );
}
