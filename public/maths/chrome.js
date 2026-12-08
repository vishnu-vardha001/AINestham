(function () {
  const LANG_KEY = "nestham-class5-lang";
  const SEM1 = ["abacus", "grouping", "regrouping", "rounding", "lcm-hcf"];
  const STR = {
    en: {
      back: "← Maths labs",
      steps: ["Predict", "Experiment", "Calculate", "Verify", "Quiz"],
      listen: "Listen",
      reset: "Reset",
    },
    te: {
      back: "← గణిత ల్యాబ్‌లు",
      steps: ["ఊహించు", "ప్రయోగం", "లెక్క", "సరిచూడు", "క్విజ్"],
      listen: "వినండి",
      reset: "మళ్లీ",
    },
    hi: {
      back: "← गणित लैब",
      steps: ["अनुमान", "प्रयोग", "गणना", "जाँच", "क्विज़"],
      listen: "सुनो",
      reset: "फिर से",
    },
  };

  function validLang(value) {
    return value === "te" || value === "hi" || value === "en" ? value : null;
  }

  const params = new URLSearchParams(location.search);
  const lang = validLang(params.get("lang")) || validLang(localStorage.getItem(LANG_KEY)) || "en";
  localStorage.setItem(LANG_KEY, lang);
  document.documentElement.lang = lang === "te" ? "te" : lang === "hi" ? "hi" : "en";

  const file = (location.pathname.split("/").pop() || "").replace(".html", "");
  const sem = params.get("sem") || (SEM1.includes(file) ? "math-sem1" : "math-sem2");
  const t = STR[lang];
  const home = `/?lang=${encodeURIComponent(lang)}&subject=maths&sem=${encodeURIComponent(sem)}`;
  const isSem2 = !SEM1.includes(file);
  let painting = false;

  function paintLink(link) {
    if (!link) return;
    if (link.getAttribute("href") !== home) link.href = home;
    if (link.textContent !== t.back) link.textContent = t.back;
  }

  if (!document.getElementById("math-chrome-style")) {
    const style = document.createElement("style");
    style.id = "math-chrome-style";
    style.textContent = ".math-langbar{display:flex;gap:8px;margin:0 0 12px;flex-wrap:wrap}.math-langbar a{text-decoration:none;color:#146e72;border:1px solid #a5c9c5;border-radius:999px;padding:6px 12px;font-weight:700;background:#fff}.math-langbar a.on{background:#146e72;color:#fff}";
    document.head.appendChild(style);
  }

  function ensureBar() {
    let bar = document.getElementById("math-langbar");
    if (bar) return;
    bar = document.createElement("div");
    bar.id = "math-langbar";
    bar.className = "math-langbar";
    bar.innerHTML = [
      ["en", "English"],
      ["te", "తెలుగు"],
      ["hi", "हिन्दी"],
    ].map(([id, label]) => {
      const next = new URL(location.href);
      next.searchParams.set("lang", id);
      next.searchParams.set("sem", sem);
      return `<a class="${id === lang ? "on" : ""}" href="${next.pathname}${next.search}">${label}</a>`;
    }).join("");
    const main = document.querySelector("main");
    if (main) main.insertBefore(bar, main.firstChild);
    else document.body.prepend(bar);
  }

  function setText(el, value) {
    if (el && el.textContent !== value) el.textContent = value;
  }

  function translateChrome() {
    if (painting || isSem2) return;
    painting = true;
    try {
      document.querySelectorAll("nav button").forEach((button, index) => {
        if (!t.steps[index]) return;
        setText(button, `${index + 1}. ${t.steps[index]}`);
      });
      document.querySelectorAll("#panel button").forEach((button) => {
        const text = button.textContent.trim();
        if (text === "🔊 Listen" || text === "Listen") setText(button, "🔊 " + t.listen);
        if (text === "↻ Reset" || text === "Reset") setText(button, "↻ " + t.reset);
      });
    } finally {
      painting = false;
    }
  }

  paintLink(document.querySelector("a.home-link"));
  ensureBar();
  translateChrome();

  if (!isSem2) {
    const nav = document.getElementById("nav");
    if (nav) {
      new MutationObserver(() => {
        if (!painting) translateChrome();
      }).observe(nav, { childList: true });
    }
  }
})();
