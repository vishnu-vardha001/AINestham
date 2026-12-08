export const LANG_KEY = "nestham-class5-lang";

export function validLang(value) {
  return value === "te" || value === "hi" || value === "en" ? value : null;
}

export function readRoute() {
  const params = new URLSearchParams(window.location.search);
  const lang = validLang(params.get("lang")) || validLang(localStorage.getItem(LANG_KEY)) || "en";
  let subject = params.get("subject") === "evs" || params.get("subject") === "maths" ? params.get("subject") : null;
  const semester = params.get("sem") || null;
  const labId = params.get("lab") || null;
  if (semester?.startsWith("math-")) subject = "maths";
  if (semester === "sem1" || semester === "sem2") subject = "evs";
  if (labId) subject = "evs";
  return { lang, subject, semester, labId };
}

export function toSearch({ lang, subject, semester, labId }) {
  const params = new URLSearchParams();
  params.set("lang", lang || "en");
  if (subject) params.set("subject", subject);
  if (semester) params.set("sem", semester);
  if (labId) params.set("lab", labId);
  return `/?${params.toString()}`;
}

export function mathsLabHref(path, { lang, sem }) {
  const params = new URLSearchParams();
  params.set("lang", lang || "en");
  params.set("sem", sem);
  return `${path}?${params.toString()}`;
}
