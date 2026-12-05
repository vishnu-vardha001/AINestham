import { useEffect, useState } from "react";

const PATH = [
  { id: "mouth", label: "Mouth", why: "Teeth and saliva start breaking the food." },
  { id: "pipe", label: "Food pipe", why: "The food pipe carries the swallow down to the stomach." },
  { id: "stomach", label: "Stomach", why: "The stomach mixes food into a soft pulp." },
  { id: "small", label: "Small intestine", why: "Useful parts of food go into the blood here." },
  { id: "large", label: "Large intestine", why: "Water is taken in. Waste is left to leave the body." },
];

const FOOD_Y = [52, 98, 168, 214, 258];

export default function DigestTry({ onProgress }) {
  const [fed, setFed] = useState(false);
  const [step, setStep] = useState(-1);
  const [msg, setMsg] = useState("Tap “Give a bite”, then tap the organs in the person, in order.");

  function feed() {
    setFed(true);
    setStep(0);
    onProgress?.({ foodStep: 0 });
    setMsg("Food is in the mouth. Tap the next organ the food should enter.");
  }

  function tap(id) {
    if (!fed) {
      setMsg("Give a bite first, so there is food to follow.");
      return;
    }
    const next = PATH[step + 1];
    if (!next) {
      setMsg("The journey is complete. Useful food has been supplied to the body.");
      return;
    }
    if (id !== next.id) {
      setMsg(`Not yet. After the ${PATH[step].label}, food does not go there. Hint: ${next.label}.`);
      return;
    }
    const n = step + 1;
    setStep(n);
    onProgress?.({ foodStep: n });
    setMsg(n === PATH.length - 1
      ? "The journey is complete. Food was supplied: mouth → pipe → stomach → intestines."
      : `Yes. ${next.why} Tap the next organ.`);
  }

  useEffect(() => {
    function onTap(event) {
      tap(event.detail);
    }
    window.addEventListener("organ-tap", onTap);
    return () => window.removeEventListener("organ-tap", onTap);
  });

  function reset() {
    setFed(false);
    setStep(-1);
    onProgress?.({ foodStep: -1 });
    setMsg("Tap “Give a bite”, then tap the organs in the person, in order.");
  }

  return (
    <div className="panel digest-panel">
      <p className="q">Follow one bite of food inside the person.</p>
      <p className="tiny">You can tap the 3D person above, or this picture. Lungs and heart are shown, but food does not travel through them.</p>
      <div className="body-board">
        <svg viewBox="0 0 260 380" className="body-svg" role="img" aria-label="Person with digestive organs">
          <title>A person. Tap mouth, food pipe, stomach, small intestine, large intestine.</title>
          <ellipse cx="110" cy="42" rx="30" ry="34" fill="#f0c7a0" />
          <path d="M82 28 Q110 4 138 28" fill="#4a3426" />
          <circle cx="100" cy="40" r="3.5" fill="#2a241c" />
          <circle cx="120" cy="40" r="3.5" fill="#2a241c" />
          <rect x="98" y="72" width="24" height="18" rx="8" fill="#f0c7a0" />
          <path d="M78 88 Q110 78 142 88 L158 250 Q110 280 62 250 Z" fill="#f7d9bd" stroke="#e7b48c" strokeWidth="4" />
          <path d="M70 250 L92 360 L108 360 L110 250" fill="#2f5f8a" />
          <path d="M110 250 L112 360 L128 360 L150 250" fill="#2f5f8a" />
          <path d="M62 110 L48 190 L62 194 L78 118" fill="#f0c7a0" />
          <path d="M158 110 L172 190 L158 194 L142 118" fill="#f0c7a0" />

          <ellipse cx="88" cy="128" rx="18" ry="16" fill="#9eb6d4" opacity="0.5" />
          <ellipse cx="132" cy="128" rx="18" ry="16" fill="#9eb6d4" opacity="0.5" />
          <text x="176" y="124" fontSize="11" fill="#5a7184">Lungs (air)</text>
          <circle cx="110" cy="140" r="8" fill="#d4534a" opacity="0.5" />
          <text x="176" y="144" fontSize="11" fill="#5a7184">Heart (blood)</text>

          <ellipse cx="110" cy="52" rx="12" ry="7" fill="#c45c6a" className={cls(step, 0)} onClick={() => tap("mouth")} />
          <text x="176" y="56" fontSize="12" fontWeight="800" fill="#10243a">Mouth</text>
          <rect x="102" y="74" width="16" height="56" rx="7" fill="#e8a0a8" className={cls(step, 1)} onClick={() => tap("pipe")} />
          <text x="176" y="100" fontSize="12" fontWeight="800" fill="#10243a">Food pipe</text>
          <ellipse cx="128" cy="168" rx="24" ry="20" fill="#e07a45" className={cls(step, 2)} onClick={() => tap("stomach")} />
          <text x="176" y="172" fontSize="12" fontWeight="800" fill="#10243a">Stomach</text>
          <ellipse cx="110" cy="214" rx="30" ry="22" fill="#f0b429" className={cls(step, 3)} onClick={() => tap("small")} />
          <text x="176" y="218" fontSize="12" fontWeight="800" fill="#10243a">Small intestine</text>
          <ellipse cx="110" cy="258" rx="34" ry="18" fill="#c46232" className={cls(step, 4)} onClick={() => tap("large")} />
          <text x="176" y="262" fontSize="12" fontWeight="800" fill="#10243a">Large intestine</text>

          {step >= 3 && Array.from({ length: 8 }).map((_, i) => (
            <circle key={i} cx={70 + (i % 4) * 28} cy={150 + Math.floor(i / 4) * 40} r="3.5" fill="#3cb464" opacity="0.85">
              <animate attributeName="opacity" values="0.3;1;0.3" dur="1.4s" begin={`${i * 0.12}s`} repeatCount="indefinite" />
            </circle>
          ))}
          {step >= 0 && (
            <circle cx={110 + (step === 2 ? 16 : 0)} cy={FOOD_Y[step]} r="8" fill="#d8b15a" stroke="#10243a" strokeWidth="1.5" />
          )}
        </svg>
      </div>
      <div className="row">
        <button className="lock" type="button" onClick={feed} disabled={fed && step >= 0 && step < PATH.length - 1}>Give a bite</button>
        <button className="ghost" type="button" onClick={reset}>Reset journey</button>
      </div>
      <ol className="done-list">
        {PATH.map((item, i) => (
          <li key={item.id} className={step >= i ? "ok" : ""}>{item.label}{step === i ? " ← food is here" : ""}</li>
        ))}
      </ol>
      <div className={`feedback ${msg.startsWith("Yes") || msg.startsWith("The journey") ? "good" : msg.startsWith("Not") ? "bad" : ""}`}>{msg}</div>
    </div>
  );
}

function cls(step, i) {
  if (step === i) return "org-hot";
  if (step > i) return "org-done";
  return "org-wait";
}
