import { useEffect, useMemo, useState } from "react";
import { STR } from "./i18n.js";
import { LABS, SEMESTERS } from "./labsData.js";
import { localizeLab } from "./labsI18n.js";
import { MATH_SEMESTERS } from "./mathsLabs.js";
import LabPlayer from "./LabPlayer.jsx";
import { LANG_KEY, mathsLabHref, readRoute, toSearch } from "./route.js";

const DONE_KEY = "nestham-class5-done";

function loadDone() {
  try {
    return JSON.parse(localStorage.getItem(DONE_KEY) || "{}");
  } catch {
    return {};
  }
}

function startRoute() {
  const route = readRoute();
  localStorage.setItem(LANG_KEY, route.lang);
  window.history.replaceState(route, "", toSearch(route));
  return route;
}

export default function App() {
  const first = useMemo(startRoute, []);
  const [lang, setLang] = useState(first.lang);
  const [subject, setSubject] = useState(first.subject);
  const [semester, setSemester] = useState(first.semester);
  const [labId, setLabId] = useState(first.labId);
  const [done, setDone] = useState(loadDone);
  const t = STR[lang];

  function apply(route) {
    setLang(route.lang);
    setSubject(route.subject);
    setSemester(route.semester);
    setLabId(route.labId);
    localStorage.setItem(LANG_KEY, route.lang);
  }

  function go(patch, replace = false) {
    const route = {
      lang,
      subject,
      semester,
      labId,
      ...patch,
    };
    apply(route);
    const url = toSearch(route);
    if (replace) window.history.replaceState(route, "", url);
    else window.history.pushState(route, "", url);
  }

  useEffect(() => {
    function onPop() {
      apply(readRoute());
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  function complete(id) {
    const next = { ...done, [id]: true };
    setDone(next);
    localStorage.setItem(DONE_KEY, JSON.stringify(next));
  }

  function changeLang(id) {
    go({ lang: id }, true);
  }

  function goHome() {
    if (labId) {
      go({ labId: null });
      return;
    }
    if (semester) {
      go({ semester: null, labId: null });
      return;
    }
    go({ subject: null, semester: null, labId: null });
  }

  const chrome = useMemo(
    () => ({ lang, t, setLang: changeLang, goHome, complete }),
    [lang, t, done, labId, subject, semester]
  );

  const lab = labId ? localizeLab(LABS[labId], lang) : null;
  const sem = SEMESTERS.find((row) => row.id === semester);
  const mathSem = MATH_SEMESTERS.find((row) => row.id === semester);

  const finished = Object.values(LABS).filter((row) => done[row.id]).length;
  const totalLabs = Object.keys(LABS).length;

  return (
    <div className={`app ${subject === "maths" ? "maths-app" : ""}`}>
      <header className="topbar">
        <button className="wordmark" type="button" onClick={() => go({ subject: null, semester: null, labId: null })}>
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
            <button key={id} className={lang === id ? "on" : ""} type="button" onClick={() => changeLang(id)} aria-pressed={lang === id}>
              {label}
            </button>
          ))}
        </div>
      </header>
      {!subject && <SubjectHome t={t} lang={lang} done={done} onOpen={(id) => go({ subject: id, semester: null, labId: null })} />}
      {subject === "evs" && !semester && <Home t={t} lang={lang} done={done} finished={finished} totalLabs={totalLabs} onOpen={(id) => go({ subject: "evs", semester: id, labId: null })} onBack={() => go({ subject: null, semester: null, labId: null })} />}
      {subject === "evs" && semester && !lab && <SemesterPage t={t} lang={lang} sem={sem} done={done} onOpen={(id) => go({ subject: "evs", semester, labId: id })} onBack={() => go({ subject: "evs", semester: null, labId: null })} />}
      {subject === "evs" && lab && <LabPlayer lab={lab} chrome={chrome} />}
      {subject === "maths" && !semester && <MathsHome t={t} lang={lang} onOpen={(id) => go({ subject: "maths", semester: id, labId: null })} onBack={() => go({ subject: null, semester: null, labId: null })} />}
      {subject === "maths" && semester && mathSem && <MathsSemesterPage t={t} lang={lang} sem={mathSem} onBack={() => go({ subject: "maths", semester: null, labId: null })} />}
    </div>
  );
}

function SubjectHome({ t, lang, done, onOpen }) {
  const evsDone = SEMESTERS.flatMap((sem) => sem.labs).filter((id) => done[id]).length;
  const evsTotal = SEMESTERS.flatMap((sem) => sem.labs).length;
  return (
    <main className="wrap page">
      <section className="hero">
        <div>
          <p className="eyebrow">{t.classEyebrow}</p>
          <h1>{t.chooseSubject}</h1>
          <p className="lede">{t.subjectIntro}</p>
        </div>
        <div className="hero-stat">
          <strong>2</strong>
          <span>{t.subjects}</span>
          <p>{t.introBody}</p>
        </div>
      </section>
      <div className="sem-grid">
        <button className="sem-card sem1" type="button" onClick={() => onOpen("evs")}>
          <span className="sem-no">EVS</span>
          <span className="meta">{t.class5}</span>
          <h2>{t.evsTitle}</h2>
          <p>{t.evsBlurb}</p>
          <div className="meter" aria-hidden="true"><i style={{ width: `${Math.round((evsDone / evsTotal) * 100)}%` }} /></div>
          <div className="foot">
            <span>{t.done(evsDone, evsTotal)}</span>
            <span className="go">{t.start}</span>
          </div>
        </button>
        <button className="sem-card maths-card" type="button" onClick={() => onOpen("maths")}>
          <span className="sem-no">M</span>
          <span className="meta">{t.class5}</span>
          <h2>{t.mathsTitle}</h2>
          <p>{t.mathsBlurb}</p>
          <div className="meter" aria-hidden="true"><i style={{ width: "0%" }} /></div>
          <div className="foot">
            <span>{t.experimentsN(10)}</span>
            <span className="go">{t.start}</span>
          </div>
        </button>
      </div>
    </main>
  );
}

function MathsHome({ t, lang, onOpen, onBack }) {
  return (
    <main className="wrap page maths-hub">
      <button className="back" type="button" onClick={onBack}>{t.backSubjects}</button>
      <p className="maths-kicker">{t.mathsKicker}</p>
      <h1>{t.mathsGradeTitle}</h1>
      <p className="sub">{t.mathsHubNote}</p>
      <div className="sem-grid">
        {MATH_SEMESTERS.map((sem) => (
          <button key={sem.id} className={`sem-card ${sem.id === "math-sem2" ? "sem2" : "sem1"}`} type="button" onClick={() => onOpen(sem.id)}>
            <span className="sem-no">{sem.mark}</span>
            <span className="meta">{t.class5}</span>
            <h2>{sem.title[lang] || sem.title.en}</h2>
            <p>{sem.blurb[lang] || sem.blurb.en}</p>
            <div className="foot">
              <span>{t.experimentsN(sem.labs.length)}</span>
              <span className="go">{t.start}</span>
            </div>
          </button>
        ))}
      </div>
    </main>
  );
}

function MathsSemesterPage({ t, lang, sem, onBack }) {
  return (
    <main className="wrap page maths-hub">
      <button className="back" type="button" onClick={onBack}>{t.mathsTitle}</button>
      <p className="maths-kicker">{t.mathsKicker} · {sem.title[lang] || sem.title.en}</p>
      <h1>{sem.title[lang] || sem.title.en}</h1>
      <p className="sub">{t.experimentsN(sem.labs.length)}</p>
      <div className="maths-grid">
        {sem.labs.map((lab, index) => (
          <a key={lab.href} className="maths-tile" href={mathsLabHref(lab.href, { lang, sem: sem.id })}>
            <span>{index + 1}</span>
            <div>
              <strong>{lab.title[lang] || lab.title.en || lab.title}</strong>
              <small>{lab.topic[lang] || lab.topic.en || lab.topic}</small>
            </div>
          </a>
        ))}
      </div>
    </main>
  );
}

function Home({ t, lang, done, finished, totalLabs, onOpen, onBack }) {
  return (
    <main className="wrap page">
      <button className="back" type="button" onClick={onBack}>{t.backSubjects}</button>
      <section className="hero">
        <div>
          <p className="eyebrow">{t.evsEyebrow}</p>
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
      <button className="back" type="button" onClick={onBack}>{t.backSemesters}</button>
      <div className="page-head">
        <div>
          <h1>{t.chooseLab || t.choose}</h1>
          <p className="sub">{sem.title[lang] || sem.title.en} · {t.labsN(sem.labs.length)}</p>
        </div>
        <p className="page-note">{sem.blurb[lang] || sem.blurb.en}</p>
      </div>
      <div className="lab-grid">
        {sem.labs.map((id, index) => {
          const lab = localizeLab(LABS[id], lang);
          return (
            <button key={id} className={`lab-tile ${done[id] ? "done" : ""}`} type="button" onClick={() => onOpen(id)}>
              <span className="num">{String(index + 1).padStart(2, "0")}</span>
              <span className="meta">{lab.topic}</span>
              <h2>{lab.nick}</h2>
              <p>{lab.blurb}</p>
              <span className="go">{done[id] ? t.labDone : t.start}</span>
            </button>
          );
        })}
      </div>
    </main>
  );
}
