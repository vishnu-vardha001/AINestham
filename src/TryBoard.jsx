import { useEffect, useMemo, useState } from "react";

export default function TryBoard({ spec, onDone, onProgress }) {
  if (spec.kind === "sort") return <SortTry spec={spec} onDone={onDone} onProgress={onProgress} />;
  if (spec.kind === "sequence") return <SequenceTry spec={spec} onDone={onDone} onProgress={onProgress} />;
  if (spec.kind === "map") return <MapTry spec={spec} onDone={onDone} onProgress={onProgress} />;
  if (spec.kind === "taps") return <TapsTry spec={spec} onDone={onDone} onProgress={onProgress} />;
  return null;
}

function Notebook({ lines }) {
  if (!lines.length) return null;
  return (
    <ol className="notebook">
      {lines.map((line, i) => <li key={`${i}-${line}`}>{line}</li>)}
    </ol>
  );
}

function SortTry({ spec, onDone, onProgress }) {
  const [pool, setPool] = useState(spec.items);
  const [placed, setPlaced] = useState({});
  const [pick, setPick] = useState(null);
  const [msg, setMsg] = useState(spec.prompt);
  const [notes, setNotes] = useState([]);
  const pictured = spec.pictured || spec.bins.some((bin) => bin.image);
  const target = spec.target === "vehicle" ? "vehicle" : spec.target === "group" ? "group" : "dustbin";

  function choose(id) {
    setPick(id);
    onProgress?.({ filled: Object.keys(placed).length, pick: id, bins: placed });
  }

  function put(binId) {
    if (!pick) {
      setMsg(pictured ? `Tap a picture first, then tap a ${target}.` : "Tap an item first, then tap a box in the list or in the 3D picture.");
      return;
    }
    const item = spec.items.find((row) => row.id === pick);
    const ok = item.bin === binId;
    const nextPlaced = { ...placed, [pick]: { bin: binId, ok } };
    setPlaced(nextPlaced);
    setPool((current) => current.filter((row) => row.id !== pick));
    setPick(null);
    const binLabel = spec.bins.find((b) => b.id === binId).label;
    const nextMsg = ok
      ? `Yes. ${item.label} goes in ${binLabel}.`
      : `Not that ${target}. ${item.label} belongs on another one.`;
    setMsg(nextMsg);
    setNotes((rows) => [...rows, ok ? `Placed ${item.label} in ${binLabel}.` : `Tried ${item.label} in the wrong group.`]);
    const nextCount = Object.keys(nextPlaced).length;
    onProgress?.({ filled: nextCount, lastId: item.id, lastBin: binId, lastOk: ok, pick: null, bins: nextPlaced });
    if (nextCount >= spec.items.length) onDone?.();
  }

  useEffect(() => {
    function onTap(event) {
      if (event.detail?.type === "bin") put(event.detail.id);
    }
    window.addEventListener("lab-tap", onTap);
    return () => window.removeEventListener("lab-tap", onTap);
  });

  function reset() {
    setPool(spec.items);
    setPlaced({});
    setPick(null);
    setMsg(spec.prompt);
    setNotes([]);
    onProgress?.({ filled: 0, lastId: null, lastBin: null, lastOk: false, pick: null, bins: {} });
  }

  return (
    <div className={`panel ${pictured ? "picture-sort" : ""}`}>
      <p className="q">{spec.prompt}</p>
      <p className="tiny">{pictured ? `The picture you pick will appear on the ${target} you tap.` : "You can tap a box below, or tap the matching object in the 3D picture."}</p>
      {pictured && (
        <div className={`waste-board ${spec.target === "vehicle" ? "vehicle-board" : ""} ${spec.bins.length === 2 ? "two-bins" : ""}`}>
          {spec.bins.map((bin) => (
            <button key={bin.id} className={`waste-bin ${pick ? "ready" : ""}`} type="button" onClick={() => put(bin.id)}>
              <img src={bin.image} alt={bin.label} />
              <strong>{bin.label}</strong>
              <div className="in-bin">
                {spec.items.filter((item) => placed[item.id]?.bin === bin.id).map((item) => (
                  <img key={item.id} src={item.image} alt={item.label} className={placed[item.id].ok ? "ok" : "bad"} />
                ))}
              </div>
            </button>
          ))}
        </div>
      )}
      <div className={`pool ${pictured ? "picture-pool" : ""}`}>
        {pool.map((item) => (
          <button key={item.id} className={`chip ${pictured ? "pic-chip" : ""} ${pick === item.id ? "on" : ""}`} type="button" onClick={() => choose(item.id)}>
            {item.image && <img src={item.image} alt="" />}
            {item.label}
          </button>
        ))}
        {!pool.length && <span className="tiny">{spec.target === "vehicle" ? "All goods are on the vehicles." : spec.target === "group" ? "All cloth pieces are sorted." : "All items are in the bins."}</span>}
      </div>
      {!pictured && (
        <div className="bins">
          {spec.bins.map((bin) => (
            <button key={bin.id} className="bin" type="button" onClick={() => put(bin.id)}>
              <strong>{bin.label}</strong>
              <ul>
                {spec.items.filter((item) => placed[item.id]?.bin === bin.id).map((item) => (
                  <li key={item.id} className={placed[item.id].ok ? "ok" : "bad"}>{item.label}</li>
                ))}
              </ul>
            </button>
          ))}
        </div>
      )}
      <div className={`feedback ${msg.startsWith("Yes") ? "good" : msg.startsWith("Not") ? "bad" : ""}`}>{msg}</div>
      <Notebook lines={notes} />
      <button className="ghost" type="button" onClick={reset}>Reset</button>
    </div>
  );
}

const ORBIT = {
  mer: { size: 44, w: 28, h: 34, t: "9s", delay: "-2s", z: 8 },
  ven: { size: 54, w: 40, h: 46, t: "14s", delay: "-6s", z: 7 },
  ear: { size: 60, w: 52, h: 58, t: "18s", delay: "-4s", z: 6 },
  mar: { size: 52, w: 64, h: 70, t: "24s", delay: "-11s", z: 5 },
  jup: { size: 82, w: 76, h: 80, t: "34s", delay: "-8s", z: 4 },
  sat: { size: 100, w: 86, h: 88, t: "42s", delay: "-20s", z: 3 },
  ura: { size: 62, w: 94, h: 94, t: "52s", delay: "-15s", z: 2 },
  nep: { size: 60, w: 100, h: 100, t: "62s", delay: "-30s", z: 1 },
};

function SolarSky({ spec, done }) {
  const placed = new Set(done.map((row) => row.id));
  const earthOn = placed.has("ear");
  return (
    <div className="solar-sky" aria-hidden="true">
      <span className="star s1" />
      <span className="star s2" />
      <span className="star s3" />
      <span className="star s4" />
      <span className="star s5" />
      {spec.items.map((item) => {
        const ring = ORBIT[item.id] || ORBIT.ear;
        return (
          <div
            key={`ring-${item.id}`}
            className="orbit-ring"
            style={{
              width: `${ring.w}%`,
              height: `${ring.h}%`,
              zIndex: ring.z,
            }}
          />
        );
      })}
      {spec.items.map((item) => {
        if (!placed.has(item.id)) return null;
        const ring = ORBIT[item.id] || ORBIT.ear;
        return (
          <div
            key={`spin-${item.id}`}
            className="orbit-spin"
            style={{
              width: `${ring.w}%`,
              height: `${ring.h}%`,
              zIndex: ring.z + 10,
              animationDuration: ring.t,
              animationDelay: ring.delay,
            }}
          >
            <div
              className={`planet-wrap ${item.id === "sat" ? "sat" : ""}`}
              style={{ animationDuration: ring.t, animationDelay: ring.delay }}
            >
              <img src={item.image} alt="" style={{ width: ring.size, height: ring.size }} />
              {item.id === "ear" && earthOn && spec.moonImage && (
                <span className="moon-path">
                  <img src={spec.moonImage} alt="" />
                </span>
              )}
              <em>{item.label}</em>
            </div>
          </div>
        );
      })}
      <div className="sun-core">
        <img src={spec.sunImage} alt="Sun" />
        <span>Sun</span>
      </div>
    </div>
  );
}

function SequenceTry({ spec, onDone, onProgress }) {
  const shuffled = useMemo(() => [...spec.items].sort(() => Math.random() - 0.5), [spec.items]);
  const [left, setLeft] = useState(shuffled);
  const [done, setDone] = useState([]);
  const [msg, setMsg] = useState(spec.prompt);
  const [notes, setNotes] = useState([]);
  const pictured = spec.pictured || spec.items.some((item) => item.image);
  const solar = pictured && spec.sunImage;

  function tap(item) {
    const nextIndex = done.length;
    const expected = spec.items[nextIndex];
    if (item.id !== expected.id) {
      setMsg(solar
        ? "Not yet. Think which planet comes next, counting out from the Sun."
        : `Not yet. The next one is not “${item.label}”. Think of the order. You can also tap the picture.`);
      return;
    }
    const next = [...done, item];
    setDone(next);
    setLeft((current) => current.filter((row) => row.id !== item.id));
    const finished = next.length === spec.items.length;
    onProgress?.({ seq: next.length, lastId: item.id, order: next.map((row) => row.id) });
    setNotes((rows) => [...rows, `${next.length}. ${item.label}`]);
    setMsg(finished
      ? "That is the full order. Watch them go around the Sun."
      : `Yes. ${item.label} is going around the Sun. Keep going.`);
    if (finished) onDone?.();
  }

  useEffect(() => {
    function onTap(event) {
      if (event.detail?.type !== "seq") return;
      const item = spec.items.find((row) => row.id === event.detail.id);
      if (item) tap(item);
    }
    window.addEventListener("lab-tap", onTap);
    return () => window.removeEventListener("lab-tap", onTap);
  });

  function reset() {
    setLeft([...spec.items].sort(() => Math.random() - 0.5));
    setDone([]);
    setMsg(spec.prompt);
    setNotes([]);
    onProgress?.({ seq: 0, lastId: null, order: [] });
  }

  return (
    <div className="panel">
      <p className="q">{spec.prompt}</p>
      <p className="tiny">{solar ? "Tap planet pictures in order from the Sun. Empty rings have no names — look at size, colour and rings." : pictured ? "Tap pictures in order." : "Tap chips below, or tap the matching object in the 3D picture, in order."}</p>
      {solar && <SolarSky spec={spec} done={done} />}
      {!pictured && (
        <ol className="done-list">
          {done.map((item) => <li key={item.id}>{item.label}</li>)}
        </ol>
      )}
      <div className={`pool ${pictured ? "picture-pool" : ""}`}>
        {left.map((item) => (
          <button key={item.id} className={`chip ${pictured ? "pic-chip" : ""}`} type="button" onClick={() => tap(item)}>
            {item.image && <img src={item.image} alt="" />}
            {item.label}
          </button>
        ))}
      </div>
      <div className={`feedback ${msg.startsWith("Yes") || msg.startsWith("That") ? "good" : msg.startsWith("Not") ? "bad" : ""}`}>{msg}</div>
      <Notebook lines={notes} />
      <button className="ghost" type="button" onClick={reset}>Reset</button>
    </div>
  );
}

function MapTry({ spec, onDone, onProgress }) {
  const [pick, setPick] = useState(null);
  const [slots, setSlots] = useState({});
  const [msg, setMsg] = useState(spec.prompt);
  const [notes, setNotes] = useState([]);
  const pictured = spec.pictured || spec.places.some((p) => p.image);

  function place(id) {
    if (!pick) {
      setMsg(pictured ? "Tap a building picture first, then tap its empty plot." : "Tap a building name first, then tap its plot.");
      return;
    }
    if (pick !== id) {
      setMsg("That plot is for a different place. Try again.");
      return;
    }
    const next = { ...slots, [id]: pick };
    setSlots(next);
    setPick(null);
    const label = spec.places.find((p) => p.id === id).label;
    setMsg(`Yes. The ${label} belongs here.`);
    setNotes((rows) => [...rows, `Placed the ${label}.`]);
    onProgress?.({ placed: next });
    if (spec.places.every((p) => next[p.id] === p.id)) onDone?.();
  }

  useEffect(() => {
    function onTap(event) {
      if (event.detail?.type === "place") place(event.detail.id);
    }
    window.addEventListener("lab-tap", onTap);
    return () => window.removeEventListener("lab-tap", onTap);
  });

  function reset() {
    setPick(null);
    setSlots({});
    setMsg(spec.prompt);
    setNotes([]);
    onProgress?.({ placed: {} });
  }

  return (
    <div className="panel">
      <p className="q">{spec.prompt}</p>
      <p className="tiny">{pictured ? "Tap a building, then tap its empty plot on the village. The building stays on the map." : "Tap a name, then tap the matching plot."}</p>
      {pictured && (
        <div className="village-land">
          <VillageBackdrop />
          <img className="village-deco house-a" src="/labs/village-house.png" alt="" />
          <img className="village-deco house-b" src="/labs/village-house.png" alt="" />
          <img className="village-deco people" src="/labs/village-people.png" alt="" />
          <img className="village-deco kids" src="/labs/village-kids.png" alt="" />
          <img className="village-deco cart" src="/labs/village-cart.png" alt="" />
          <img className="village-deco animals" src="/labs/village-animals.png" alt="" />
          <img className="village-deco cows" src="/labs/village-cows.png" alt="" />
          <img className="village-deco hens" src="/labs/village-hens.png" alt="" />
          <img className="village-deco pets" src="/labs/village-pets.png" alt="" />
          {spec.places.map((p) => (
            <button
              key={p.id}
              className={`land-plot ${slots[p.id] ? "built" : "empty"} ${pick ? "ready" : ""}`}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              type="button"
              onClick={() => place(p.id)}
            >
              {slots[p.id] ? (
                <img src={p.image} alt={p.label} />
              ) : (
                <span>{p.clue}</span>
              )}
            </button>
          ))}
        </div>
      )}
      <div className={`pool ${pictured ? "picture-pool" : ""}`}>
        {spec.places.filter((p) => !slots[p.id]).map((p) => (
          <button key={p.id} className={`chip ${pictured ? "pic-chip" : ""} ${pick === p.id ? "on" : ""}`} type="button" onClick={() => setPick(p.id)}>
            {p.image && <img src={p.image} alt="" />}
            {p.label}
          </button>
        ))}
        {spec.places.every((p) => slots[p.id]) && <span className="tiny">The village is built. Every helper has a place.</span>}
      </div>
      {!pictured && (
        <div className="village">
          {spec.places.map((p) => (
            <button key={p.id} className={`plot ${slots[p.id] === p.id ? "ok" : ""}`} type="button" onClick={() => place(p.id)}>
              <span>{p.clue}</span>
              <strong>{slots[p.id] ? spec.places.find((x) => x.id === slots[p.id])?.label : "Empty plot"}</strong>
            </button>
          ))}
        </div>
      )}
      <div className={`feedback ${msg.startsWith("Yes") ? "good" : ""}`}>{msg}</div>
      <Notebook lines={notes} />
      <button className="ghost" type="button" onClick={reset}>Reset</button>
    </div>
  );
}

function Tree({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-5" y="30" width="10" height="18" rx="2" fill="#6b4423" />
      <circle cx="-12" cy="22" r="14" fill="#1f7a3a" />
      <circle cx="12" cy="22" r="14" fill="#2f9a48" />
      <circle cx="0" cy="10" r="16" fill="#2d8f42" />
    </g>
  );
}

function VillageBackdrop() {
  return (
    <svg className="village-scene" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="1000" height="420" fill="#8fce63" />
      <ellipse cx="180" cy="80" rx="120" ry="40" fill="#9ed66f" />
      <ellipse cx="820" cy="90" rx="140" ry="46" fill="#9ed66f" />
      <ellipse cx="500" cy="360" rx="200" ry="50" fill="#7fbe55" />
      <path d="M-40 250 C 160 200, 240 310, 430 255 S 720 175, 1040 270" fill="none" stroke="#a67c4a" strokeWidth="58" strokeLinecap="round" />
      <path d="M-40 250 C 160 200, 240 310, 430 255 S 720 175, 1040 270" fill="none" stroke="#d2b48c" strokeWidth="40" strokeLinecap="round" />
      <path d="M-40 250 C 160 200, 240 310, 430 255 S 720 175, 1040 270" fill="none" stroke="#fff8e8" strokeWidth="3" strokeDasharray="16 18" strokeLinecap="round" opacity="0.7" />
      <ellipse cx="880" cy="340" rx="70" ry="38" fill="#5eb3d4" />
      <ellipse cx="900" cy="332" rx="48" ry="24" fill="#7ecce6" opacity="0.7" />
      <Tree x="40" y="18" s="0.9" />
      <Tree x="95" y="8" s="1.15" />
      <Tree x="170" y="4" s="0.75" />
      <Tree x="250" y="22" s="1" />
      <Tree x="380" y="8" s="0.85" />
      <Tree x="470" y="2" s="1.05" />
      <Tree x="560" y="10" s="0.8" />
      <Tree x="640" y="6" s="1.1" />
      <Tree x="910" y="18" s="1.2" />
      <Tree x="970" y="70" s="0.85" />
      <Tree x="980" y="150" s="0.7" />
      <Tree x="20" y="160" s="0.8" />
      <Tree x="8" y="250" s="1" />
      <Tree x="55" y="310" s="0.85" />
      <Tree x="140" y="340" s="0.7" />
      <Tree x="280" y="350" s="0.95" />
      <Tree x="400" y="345" s="0.8" />
      <Tree x="520" y="355" s="1.05" />
      <Tree x="640" y="340" s="0.75" />
      <Tree x="760" y="350" s="0.9" />
      <Tree x="20" y="380" s="0.65" />
      <Tree x="980" y="300" s="0.9" />
    </svg>
  );
}

function TapsTry({ spec, onDone, onProgress }) {
  const [open, setOpen] = useState(() => Array(spec.taps).fill(true));
  const [notes, setNotes] = useState([]);
  const closedCount = open.filter((v) => !v).length;
  const saved = closedCount * 18;

  function close(index) {
    setOpen((current) => {
      if (!current[index]) return current;
      const next = [...current];
      next[index] = false;
      const closedFlags = next.map((isOpen) => !isOpen);
      onProgress?.({ closed: closedFlags });
      setNotes((rows) => [...rows, `Closed tap ${index + 1}. About ${(closedFlags.filter(Boolean).length) * 18} litres saved in this story.`]);
      if (next.every((v) => !v)) onDone?.();
      return next;
    });
  }

  useEffect(() => {
    function onTap(event) {
      if (event.detail?.type === "tap") close(event.detail.index);
    }
    window.addEventListener("lab-tap", onTap);
    return () => window.removeEventListener("lab-tap", onTap);
  });

  function reset() {
    setOpen(Array(spec.taps).fill(true));
    setNotes([]);
    onProgress?.({ closed: [] });
  }

  const pictured = spec.pictured && spec.dripImage;
  return (
    <div className="panel">
      <p className="q">{spec.prompt}</p>
      <p className="tiny">{pictured ? "Tap each dripping tap. It closes, and the tank fills a little. Amounts are a classroom story, not a real meter." : "Tap a dripping tap below or in the 3D picture. The tank fills with saved water. Amounts are a classroom story, not a real meter."}</p>
      {pictured && (
        <div className="save-tank" aria-hidden="true">
          <div className="save-water" style={{ height: `${12 + closedCount * 22}%` }} />
          <span>{saved} L saved</span>
        </div>
      )}
      <div className={`taps ${pictured ? "picture-taps" : ""}`}>
        {open.map((isOpen, index) => (
          <button key={index} className={`tap ${isOpen ? "drip" : "shut"} ${pictured ? "pic-tap" : ""}`} type="button" onClick={() => isOpen && close(index)}>
            {pictured && <img src={isOpen ? spec.dripImage : spec.shutImage} alt="" />}
            <span>{isOpen ? "Drip" : "Closed"}</span>
            Tap {index + 1}
          </button>
        ))}
      </div>
      <div className="feedback good">{closedCount} of {spec.taps} taps closed · about {saved} litres saved in the story</div>
      <Notebook lines={notes} />
      <button className="ghost" type="button" onClick={reset}>Reset</button>
    </div>
  );
}
