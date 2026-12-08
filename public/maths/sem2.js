const UI = {
  en: {
    steps: ["Predict", "Experiment", "Calculate", "Verify", "Quiz"],
    mode: "Mode",
    apply: "Apply values",
    predictPrompt: "What do you think the result will be? Make a prediction before testing.",
    prediction: "Your prediction",
    start: "Start experiment",
    explore: "Explore the workbench one step at a time.",
    run: "Run experiment",
    next: "Next visual step",
    complete: "Complete demonstration",
    continueCalc: "Continue to calculation",
    visual: (a, b) => `Visual step ${a} / ${b}`,
    enter: "Enter your own answer.",
    check: "Check answer",
    show: "Show answer",
    continue: "Continue",
    reveal: "Reveal worked result",
    quiz: "Quiz",
    tryReset: "Try another set of values using Reset.",
    listen: "Listen",
    reset: "Reset",
    needAnswer: "Enter an answer first.",
    correct: "Correct! Well done.",
    again: "Try again. Use the formula and workbench.",
    result: "Result:",
    quizOk: "★ Correct! 1 / 1",
    quizBad: "Try again!",
    values: "Values applied.",
    numbers: "Enter valid numbers.",
  },
  te: {
    steps: ["ఊహించు", "ప్రయోగం", "లెక్క", "సరిచూడు", "క్విజ్"],
    mode: "మోడ్",
    apply: "విలువలు వర్తింపజేయి",
    predictPrompt: "ఫలితం ఏమవుతుందని అనుకుంటున్నారు? పరీక్షకు ముందు ఊహించండి.",
    prediction: "మీ ఊహ",
    start: "ప్రయోగం మొదలుపెట్టండి",
    explore: "పనిబల్లను ఒక్కో అడుగు చూడండి.",
    run: "ప్రయోగం నడపండి",
    next: "తర్వాతి దృశ్యం",
    complete: "పూర్తి ప్రదర్శన",
    continueCalc: "లెక్కకు వెళ్లండి",
    visual: (a, b) => `దృశ్యం ${b}లో ${a}`,
    enter: "మీ సమాధానం రాయండి.",
    check: "సమాధానం చూడండి",
    show: "సమాధానం చూపించు",
    continue: "కొనసాగించు",
    reveal: "పూర్తి ఫలితం",
    quiz: "క్విజ్",
    tryReset: "మళ్లీతో వేరే సంఖ్యలు ప్రయత్నించండి.",
    listen: "వినండి",
    reset: "మళ్లీ",
    needAnswer: "ముందు సమాధానం రాయండి.",
    correct: "సరైనది! బాగుంది.",
    again: "మళ్లీ ప్రయత్నించండి. సూత్రం మరియు పనిబల్లను వాడండి.",
    result: "ఫలితం:",
    quizOk: "★ సరైనది! 1 / 1",
    quizBad: "మళ్లీ ప్రయత్నించండి!",
    values: "విలువలు వర్తించాయి.",
    numbers: "సరైన సంఖ్యలు రాయండి.",
  },
  hi: {
    steps: ["अनुमान", "प्रयोग", "गणना", "जाँच", "क्विज़"],
    mode: "मोड",
    apply: "मान लागू करें",
    predictPrompt: "परिणाम क्या होगा? जाँच से पहले अनुमान लगाओ।",
    prediction: "तुम्हारा अनुमान",
    start: "प्रयोग शुरू करें",
    explore: "कार्यपट्ट को एक-एक कदम देखो।",
    run: "प्रयोग चलाओ",
    next: "अगला दृश्य",
    complete: "पूरी झलक",
    continueCalc: "गणना पर जाओ",
    visual: (a, b) => `दृश्य ${b} में से ${a}`,
    enter: "अपना उत्तर लिखो।",
    check: "उत्तर जाँचो",
    show: "उत्तर दिखाओ",
    continue: "आगे",
    reveal: "पूरा परिणाम",
    quiz: "क्विज़",
    tryReset: "रीसेट से नए अंक आज़माओ।",
    listen: "सुनो",
    reset: "फिर से",
    needAnswer: "पहले उत्तर लिखो।",
    correct: "सही! बहुत अच्छा।",
    again: "फिर कोशिश करो। सूत्र और पट्ट का उपयोग करो।",
    result: "परिणाम:",
    quizOk: "★ सही! 1 / 1",
    quizBad: "फिर कोशिश करो!",
    values: "मान लागू हो गए।",
    numbers: "सही संख्याएँ लिखो।",
  },
};

function currentLang() {
  const params = new URLSearchParams(location.search);
  const stored = localStorage.getItem("nestham-class5-lang");
  const value = params.get("lang") || stored || "en";
  return value === "te" || value === "hi" ? value : "en";
}

let lang = currentLang();
let names = UI[lang].steps;
const $ = (id) => document.getElementById(id);
const escapeText = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let C, stage = 0, mode = 0, a, b, step = 0, done = false, answer = "", pred = "";

function gcd(x, y) {
  x = Math.abs(x); y = Math.abs(y);
  while (y) { const t = y; y = x % y; x = t; }
  return x || 1;
}

function result() {
  switch (C.id) {
    case "geometry":
      return mode === 0
        ? (a === 90 ? "right" : a < 90 ? "acute" : a < 180 ? "obtuse" : "straight")
        : (a === 3 ? "triangle" : a === 4 ? "quadrilateral" : a === 5 ? "pentagon" : a === 6 ? "hexagon" : `${a}-gon`);
    case "data":
      return mode === 0 ? a + b : (a >= b ? "first" : "second");
    case "fractions":
      return mode === 0 ? `${a}/${b}` : `${a / gcd(a, b)}/${b / gcd(a, b)}`;
    case "measure":
      return mode === 0 ? a / 100 : 2 * (a + b);
    case "time":
      return mode === 0 ? a * 60 + b : Math.abs((a * 60 + b) - (C.start * 60 + C.startMin));
    default:
      return 0;
  }
}

function maxstep() {
  if (C.id === "geometry") return 3;
  if (C.id === "data") return Math.min(a + b, 12);
  if (C.id === "fractions") return b;
  if (C.id === "measure") return 3;
  return 3;
}

function art() {
  let d = "<defs>";
  for (const [id, l, h] of [
    ["red", "#ff9b78", "#a82028"],
    ["blue", "#a8e4ff", "#1765a0"],
    ["gold", "#fff1a2", "#c18019"],
    ["green", "#a8df8a", "#246a43"],
    ["purple", "#e1c5ff", "#7140a0"],
    ["wood", "#f7d7a3", "#a96c39"],
    ["water", "#b8f3ff", "#3298c4"],
  ]) {
    d += `<linearGradient id="${id}" x2="0.8" y2="1"><stop stop-color="${l}"/><stop offset="1" stop-color="${h}"/></linearGradient>`;
  }
  return `${d}<filter id="shadow"><feDropShadow dx="1" dy="3" stdDeviation="2" flood-opacity=".22"/></filter></defs>`;
}

function svg(s) {
  return `<svg viewBox="0 0 760 280" role="img" aria-label="Mathematical workbench">${art()}${s}</svg>`;
}

function txt(x, y, t, size = 16) {
  return `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="#173c40">${escapeText(t)}</text>`;
}

function polygonPoints(n, cx, cy, r) {
  return Array.from({ length: n }, (_, i) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return `${cx + r * Math.cos(ang)},${cy + r * Math.sin(ang)}`;
  }).join(" ");
}

function clockHands(h, m, cx, cy) {
  const ha = ((h % 12) + m / 60) * 30 * Math.PI / 180;
  const ma = m * 6 * Math.PI / 180;
  const hx = cx + 42 * Math.sin(ha);
  const hy = cy - 42 * Math.cos(ha);
  const mx = cx + 62 * Math.sin(ma);
  const my = cy - 62 * Math.cos(ma);
  return `<line x1="${cx}" y1="${cy}" x2="${hx}" y2="${hy}" stroke="#173c40" stroke-width="6" stroke-linecap="round"/>
    <line x1="${cx}" y1="${cy}" x2="${mx}" y2="${my}" stroke="#146e72" stroke-width="3" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="6" fill="#c18019"/>`;
}

function scene() {
  let s = "";
  if (C.id === "geometry") {
    s += `<rect width="760" height="280" rx="14" fill="#e2f5fa"/>`;
    if (mode === 0) {
      const ang = (a * Math.PI) / 180;
      const x = 380 + 120 * Math.cos(ang);
      const y = 180 - 120 * Math.sin(ang);
      s += `<path d="M260 180H500" stroke="#367d80" stroke-width="6"/>
        <path d="M380 180 L${x} ${y}" stroke="#c18019" stroke-width="6"/>
        <path d="M430 180 A50 50 0 ${a > 180 ? 1 : 0} 0 ${380 + 50 * Math.cos(ang)} ${180 - 50 * Math.sin(ang)}" fill="none" stroke="#138b80" stroke-width="3"/>
        ${txt(380, 40, `${a}°`, 28)}${step ? txt(380, 250, `This angle is ${result()}.`, 18) : ""}`;
    } else {
      s += `<polygon points="${polygonPoints(a, 380, 140, 90)}" fill="url(#gold)" stroke="#a97925" stroke-width="4"/>
        ${txt(380, 250, step ? `${a} sides → ${result()}` : `Count the sides.`, 18)}`;
    }
  } else if (C.id === "data") {
    const shownA = Math.min(step, a);
    const shownB = Math.max(0, Math.min(step - a, b));
    s += `<rect width="760" height="280" rx="14" fill="#e1f4f5"/><path d="M0 160H760V280H0Z" fill="#f5dfb8"/>`;
    for (let i = 0; i < shownA; i++) {
      const x = 40 + (i % 8) * 40;
      const y = 50 + Math.floor(i / 8) * 36;
      s += `<circle cx="${x}" cy="${y}" r="12" fill="url(#red)"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="10" fill="#fff">M</text>`;
    }
    for (let i = 0; i < shownB; i++) {
      const x = 40 + (i % 8) * 40;
      const y = 170 + Math.floor(i / 8) * 36;
      s += `<circle cx="${x}" cy="${y}" r="12" fill="url(#gold)"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="10" fill="#51360d">B</text>`;
    }
    const ha = 20 + shownA * 12;
    const hb = 20 + shownB * 12;
    s += `<rect x="520" y="${240 - ha}" width="70" height="${ha}" fill="#a82028" rx="6"/>
      <rect x="620" y="${240 - hb}" width="70" height="${hb}" fill="#c18019" rx="6"/>
      ${txt(555, 265, "Mangoes")}${txt(655, 265, "Bananas")}
      ${txt(380, 30, `Tally: mangoes ${shownA} · bananas ${shownB}`)}`;
  } else if (C.id === "fractions") {
    const filled = Math.min(step, a);
    s += `<rect width="760" height="280" rx="14" fill="#fff9ed"/>`;
    if (mode === 0) {
      const w = 560 / b;
      for (let i = 0; i < b; i++) {
        s += `<rect x="${100 + i * w}" y="80" width="${w - 4}" height="110" rx="6" fill="${i < filled ? "url(#green)" : "#eaf6f4"}" stroke="#246a43"/>`;
      }
      s += txt(380, 40, `Shade ${a} of ${b} equal parts`, 18) + txt(380, 230, `${filled}/${b}`, 28);
    } else {
      const g = gcd(a, b);
      s += `<rect x="80" y="70" width="260" height="90" fill="#eaf6f4" stroke="#146e72"/>`;
      for (let i = 0; i < b; i++) {
        const w = 260 / b;
        s += `<rect x="${80 + i * w}" y="70" width="${w}" height="90" fill="${i < a ? "url(#purple)" : "transparent"}" stroke="#7140a0"/>`;
      }
      s += txt(210, 190, `${a}/${b}`) + txt(380, 120, "=");
      s += `<rect x="420" y="70" width="260" height="90" fill="#eaf6f4" stroke="#146e72"/>`;
      const nb = b / g; const na = a / g; const w2 = 260 / nb;
      for (let i = 0; i < nb; i++) {
        s += `<rect x="${420 + i * w2}" y="70" width="${w2}" height="90" fill="${i < na && step >= b ? "url(#gold)" : i < na ? "#d4ece8" : "transparent"}" stroke="#c18019"/>`;
      }
      s += txt(550, 190, step >= b ? `${na}/${nb}` : "?") + txt(380, 250, "Fold equal groups to simplify.");
    }
  } else if (C.id === "measure") {
    s += `<rect width="760" height="280" rx="14" fill="#e2f5fa"/><path d="M0 200H760V280H0Z" fill="#c8e5b5"/>`;
    if (mode === 0) {
      const px = Math.min(640, a * 1.2);
      s += `<rect x="60" y="110" width="${px}" height="18" rx="4" fill="url(#wood)"/>
        ${Array.from({ length: 11 }, (_, i) => `<path d="M${60 + i * (px / 10)} 102v34" stroke="#367d80"/>`).join("")}
        ${txt(60, 90, "0 cm")}${txt(60 + px, 90, `${a} cm`)}
        ${step ? txt(380, 250, `${a} cm = ${a / 100} m`, 20) : txt(380, 250, "100 cm make 1 metre.")}`;
    } else {
      const w = Math.min(420, a * 12);
      const h = Math.min(140, b * 12);
      s += `<rect x="${380 - w / 2}" y="${150 - h / 2}" width="${w}" height="${h}" fill="url(#blue)" stroke="#1765a0" stroke-width="4"/>
        ${txt(380, 40, `length ${a} · breadth ${b}`)}
        ${step ? txt(380, 250, `Perimeter = 2 × (${a} + ${b}) = ${2 * (a + b)}`, 18) : txt(380, 250, "Walk around all four sides.")}`;
    }
  } else {
    s += `<rect width="760" height="280" rx="14" fill="#d9f1f4"/><circle cx="650" cy="48" r="22" fill="#ffe49b"/>`;
    const drawClock = (cx, h, m, label) => {
      let g = `<circle cx="${cx}" cy="140" r="88" fill="#fff" stroke="#146e72" stroke-width="6"/>`;
      for (let i = 0; i < 12; i++) {
        const ang = (i * 30 * Math.PI) / 180;
        g += `<circle cx="${cx + 72 * Math.sin(ang)}" cy="${140 - 72 * Math.cos(ang)}" r="3" fill="#173c40"/>`;
      }
      return g + clockHands(h, m, cx, 140) + txt(cx, 250, label);
    };
    if (mode === 0) s += drawClock(380, a, b, `${a}:${String(b).padStart(2, "0")}`);
    else {
      s += drawClock(220, C.start, C.startMin, "Start") + drawClock(540, a, b, "End");
      if (step) s += txt(380, 40, `Duration = ${result()} minutes`, 18);
    }
  }
  return svg(s);
}

function formula() {
  switch (C.id) {
    case "geometry":
      return mode === 0
        ? `Acute < 90°, right = 90°, obtuse > 90° and < 180°, straight = 180°. This angle is ${a}°.`
        : `A closed shape with ${a} sides is a ${result()}.`;
    case "data":
      return mode === 0
        ? `Total fruits = mangoes + bananas = ${a} + ${b} = ${a + b}.`
        : `Compare the two bars. The taller bar is ${a >= b ? "mangoes" : "bananas"}.`;
    case "fractions":
      return mode === 0
        ? `The bar is split into ${b} equal parts. ${a} parts are shaded. Fraction = ${a}/${b}.`
        : `Divide numerator and denominator by ${gcd(a, b)}. ${a}/${b} = ${result()}.`;
    case "measure":
      return mode === 0
        ? `1 m = 100 cm, so ${a} cm = ${a} ÷ 100 = ${a / 100} m.`
        : `Perimeter of a rectangle = 2 × (length + breadth) = 2 × (${a} + ${b}) = ${2 * (a + b)}.`;
    default:
      return mode === 0
        ? `${a} hours ${b} minutes = ${a} × 60 + ${b} = ${a * 60 + b} minutes.`
        : `Elapsed minutes = |end − start| = ${result()} minutes.`;
  }
}

function numericResult() {
  const r = result();
  if (typeof r === "number") return r;
  return null;
}

function setup() {
  const modes = C.modes.map((m, i) => `<option value="${i}" ${i === mode ? "selected" : ""}>${m}</option>`).join("");
  const ui = UI[lang];
  return `<div class="setup-row"><label>${ui.mode}<select id="mode" onchange="changeMode(this.value)">${modes}</select></label>
    <label>${C.labelA}<input id="a" type="number" value="${a}"></label>
    ${C.hideB ? "" : `<label>${C.labelB}<input id="b" type="number" value="${b}"></label>`}
    <button onclick="apply()">${ui.apply}</button></div>`;
}

function changeMode(v) {
  mode = +v;
  step = 0; done = false; answer = ""; pred = "";
  if (C.id === "geometry") { a = mode === 0 ? 90 : 4; b = 0; }
  if (C.id === "measure") { a = mode === 0 ? 250 : 8; b = mode === 0 ? 0 : 5; }
  if (C.id === "time") { a = mode === 0 ? 3 : 4; b = mode === 0 ? 15 : 40; }
  if (C.id === "fractions") { a = 2; b = 6; }
  render();
}

function apply(redraw = true) {
  const x = Number($("a").value);
  const y = C.hideB ? 0 : Number($("b").value);
  if (!Number.isFinite(x) || (!C.hideB && !Number.isFinite(y))) {
    $("feedback").textContent = UI[lang].numbers;
    return false;
  }
  if (C.id === "geometry") {
    if (mode === 0 && (x <= 0 || x > 180)) { $("feedback").textContent = "Use an angle from 1° to 180°."; return false; }
    if (mode === 1 && (x < 3 || x > 8)) { $("feedback").textContent = "Use 3 to 8 sides."; return false; }
  }
  if (C.id === "data" && (x < 0 || y < 0 || x > 24 || y > 24)) { $("feedback").textContent = "Use counts from 0 to 24."; return false; }
  if (C.id === "fractions" && (x < 1 || y < 2 || x > y || y > 12)) { $("feedback").textContent = "Use a proper fraction with denominator 2–12."; return false; }
  if (C.id === "measure" && mode === 0 && (x < 1 || x > 500)) { $("feedback").textContent = "Use length 1–500 cm."; return false; }
  if (C.id === "measure" && mode === 1 && (x < 1 || y < 1 || x > 20 || y > 20)) { $("feedback").textContent = "Use length and breadth 1–20."; return false; }
  if (C.id === "time" && (x < 0 || x > 12 || y < 0 || y > 59)) { $("feedback").textContent = "Hours 0–12, minutes 0–59."; return false; }
  a = x; b = y; step = 0; done = false; answer = ""; pred = "";
  if (redraw) { render(); $("feedback").textContent = UI[lang].values; }
  return true;
}

function commitPending() {
  if (!$("a")) return true;
  const x = $("a").value, y = $("b")?.value;
  if (x !== String(a) || (y !== undefined && y !== String(b))) return apply(false);
  return true;
}

function go(i) {
  if (i > 1 && !done) return;
  if (stage <= 1 && i !== stage && !commitPending()) return;
  stage = i;
  render();
}

function runStep(all) {
  if (!commitPending()) return;
  step = all ? maxstep() : Math.min(step + 1, maxstep());
  done = step >= maxstep();
  render();
}

function check() {
  if (answer === "") { $("feedback").textContent = UI[lang].needAnswer; return; }
  const r = result();
  const ok = typeof r === "number" ? Number(answer) === r : String(answer).trim().toLowerCase() === String(r).toLowerCase();
  $("feedback").textContent = ok ? UI[lang].correct : UI[lang].again;
}

function show() {
  $("feedback").textContent = formula() + "  " + UI[lang].result + " " + result();
}

function quiz(i) {
  $("feedback").textContent = i === C.quizCorrect ? UI[lang].quizOk : UI[lang].quizBad;
}

function speak(t) {
  if (!("speechSynthesis" in window)) { $("feedback").textContent = "Narration is not supported in this browser."; return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t);
  u.lang = "en-IN";
  speechSynthesis.speak(u);
}

function reset() {
  stage = 0; mode = 0; a = C.a; b = C.b; step = 0; done = false; answer = ""; pred = "";
  render();
}

function wrapActions() {
  const panel = $("panel");
  let row = null;
  for (const el of Array.from(panel.children)) {
    if (el.matches("button,input,select")) {
      if (!row) { row = document.createElement("div"); row.className = "action-row"; panel.insertBefore(row, el); }
      row.appendChild(el);
    } else row = null;
  }
  if (panel.lastElementChild?.classList.contains("action-row")) panel.lastElementChild.classList.add("utility-row");
}

function render() {
  const ui = UI[lang];
  names = ui.steps;
  $("chapter").textContent = C.chapter;
  $("nav").innerHTML = names.map((n, i) => `<button class="${i === stage ? "active" : ""}" ${i > 1 && !done ? "disabled" : ""} onclick="go(${i})">${i + 1}. ${n}</button>`).join("");
  $("heading").textContent = `${names[stage]} • ${C.title}`;
  $("scene").innerHTML = scene();
  let h = "";
  if (stage === 0) {
    h = setup() + `<p>${ui.predictPrompt}</p>
      <input id="prediction" placeholder="${ui.prediction}" value="${escapeText(pred)}">
      <button class="primary" onclick="if(commitPending()){pred=$('prediction').value;go(1)}">${ui.start}</button>`;
  }
  if (stage === 1) {
    h = setup() + `<p>${ui.explore}</p>
      <button class="primary" onclick="runStep(false)">${step ? ui.next : ui.run}</button>
      <button onclick="runStep(true)">${ui.complete}</button>
      <button onclick="go(2)" ${done ? "" : "disabled"}>${ui.continueCalc}</button>
      <p>${ui.visual(step, maxstep())}</p>`;
  }
  if (stage === 2) {
    h = `<div id="steps">${formula()}</div><p>${ui.enter}</p>
      <input id="ans" value="${escapeText(answer)}" oninput="answer=this.value">
      <button class="primary" onclick="check()">${ui.check}</button>
      <button onclick="show()">${ui.show}</button>
      <button onclick="go(3)">${ui.continue}</button>`;
  }
  if (stage === 3) {
    h = `<p>${formula()}</p><button onclick="show()">${ui.reveal}</button> <button class="primary" onclick="go(4)">${ui.quiz}</button>`;
  }
  if (stage === 4) {
    h = `<h3>${C.quiz}</h3>${C.opts.map((v, i) => `<button onclick="quiz(${i})">${v}</button>`).join(" ")}<p>${ui.tryReset}</p>`;
  }
  $("panel").innerHTML = h + `<p id="feedback" role="status"></p>
    <button onclick="speak(document.getElementById('panel').innerText)">🔊 ${ui.listen}</button>
    <button onclick="reset()">↻ ${ui.reset}</button>`;
  wrapActions();
}

function pickLang(value) {
  if (!value || typeof value === "string" || Array.isArray(value)) return value;
  return value[lang] || value.en || value;
}

function boot(config) {
  lang = currentLang();
  C = {
    ...config,
    title: pickLang(config.title),
    chapter: pickLang(config.chapter),
    modes: pickLang(config.modes),
    labelA: pickLang(config.labelA),
    labelB: pickLang(config.labelB),
    quiz: pickLang(config.quiz),
    opts: pickLang(config.opts),
  };
  a = C.a;
  b = C.b;
  const heading = document.querySelector("main h1");
  if (heading) heading.textContent = C.title;
  document.title = C.title;
  render();
}

window.boot = boot;
window.go = go;
window.changeMode = changeMode;
window.apply = apply;
window.runStep = runStep;
window.check = check;
window.show = show;
window.quiz = quiz;
window.reset = reset;
window.speak = speak;
