import { useMemo, useState } from "react";

export default function TryBoard({ spec, onDone, onProgress }) {
  if (spec.kind === "sort") return <SortTry spec={spec} onDone={onDone} onProgress={onProgress} />;
  if (spec.kind === "sequence") return <SequenceTry spec={spec} onDone={onDone} onProgress={onProgress} />;
  if (spec.kind === "map") return <MapTry spec={spec} onDone={onDone} onProgress={onProgress} />;
  if (spec.kind === "taps") return <TapsTry spec={spec} onDone={onDone} onProgress={onProgress} />;
  return null;
}

function SortTry({ spec, onDone, onProgress }) {
  const [pool, setPool] = useState(spec.items);
  const [placed, setPlaced] = useState({});
  const [pick, setPick] = useState(null);
  const [msg, setMsg] = useState(spec.prompt);

  function put(binId) {
    if (!pick) {
      setMsg("Tap an item first, then tap a box.");
      return;
    }
    const item = spec.items.find((row) => row.id === pick);
    const ok = item.bin === binId;
    setPlaced((current) => ({ ...current, [pick]: { bin: binId, ok } }));
    setPool((current) => current.filter((row) => row.id !== pick));
    setPick(null);
    setMsg(ok ? `Yes. ${item.label} belongs in ${spec.bins.find((b) => b.id === binId).label}.` : `Not that box. ${item.label} fits another group. Try a different item, then check Why.`);
    const nextCount = Object.keys(placed).length + 1;
    onProgress?.({ filled: nextCount });
    if (nextCount >= spec.items.length) onDone?.();
  }

  function reset() {
    setPool(spec.items);
    setPlaced({});
    setPick(null);
    setMsg(spec.prompt);
  }

  return (
    <div className="panel">
      <p className="q">{spec.prompt}</p>
      <div className="pool">
        {pool.map((item) => (
          <button key={item.id} className={`chip ${pick === item.id ? "on" : ""}`} type="button" onClick={() => setPick(item.id)}>
            {item.label}
          </button>
        ))}
        {!pool.length && <span className="tiny">All items placed.</span>}
      </div>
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
      <div className={`feedback ${msg.startsWith("Yes") ? "good" : msg.startsWith("Not") ? "bad" : ""}`}>{msg}</div>
      <button className="ghost" type="button" onClick={reset}>Reset</button>
    </div>
  );
}

function SequenceTry({ spec, onDone, onProgress }) {
  const shuffled = useMemo(() => [...spec.items].sort(() => Math.random() - 0.5), [spec.items]);
  const [left, setLeft] = useState(shuffled);
  const [done, setDone] = useState([]);
  const [msg, setMsg] = useState(spec.prompt);

  function tap(item) {
    const nextIndex = done.length;
    const expected = spec.items[nextIndex];
    if (item.id !== expected.id) {
      setMsg(`Not yet. The next one is not “${item.label}”. Think of the order.`);
      return;
    }
    setDone((current) => [...current, item]);
    setLeft((current) => current.filter((row) => row.id !== item.id));
    const finished = nextIndex + 1 === spec.items.length;
    onProgress?.({ seq: nextIndex + 1 });
    setMsg(finished ? "That is the full order. Well done." : "Yes. Keep going.");
    if (finished) onDone?.();
  }

  return (
    <div className="panel">
      <p className="q">{spec.prompt}</p>
      <ol className="done-list">
        {done.map((item) => <li key={item.id}>{item.label}</li>)}
      </ol>
      <div className="pool">
        {left.map((item) => (
          <button key={item.id} className="chip" type="button" onClick={() => tap(item)}>{item.label}</button>
        ))}
      </div>
      <div className={`feedback ${msg.startsWith("Yes") || msg.startsWith("That") ? "good" : msg.startsWith("Not") ? "bad" : ""}`}>{msg}</div>
    </div>
  );
}

function MapTry({ spec, onDone, onProgress }) {
  const [pick, setPick] = useState(null);
  const [slots, setSlots] = useState({});
  const [msg, setMsg] = useState(spec.prompt);

  function place(id) {
    if (!pick) {
      setMsg("Tap a building name first.");
      return;
    }
    if (pick !== id) {
      setMsg("That plot is for a different place. Try again.");
      return;
    }
    const next = { ...slots, [id]: pick };
    setSlots(next);
    setPick(null);
    setMsg(`Yes. The ${spec.places.find((p) => p.id === id).label} belongs here.`);
    onProgress?.({ placed: next });
    if (spec.places.every((p) => next[p.id] === p.id)) onDone?.();
  }

  return (
    <div className="panel">
      <p className="q">{spec.prompt}</p>
      <div className="pool">
        {spec.places.filter((p) => !Object.values(slots).includes(p.id)).map((p) => (
          <button key={p.id} className={`chip ${pick === p.id ? "on" : ""}`} type="button" onClick={() => setPick(p.id)}>
            {p.label}
          </button>
        ))}
      </div>
      <div className="village">
        {spec.places.map((p) => (
          <button key={p.id} className={`plot ${slots[p.id] === p.id ? "ok" : slots[p.id] ? "bad" : ""}`} type="button" onClick={() => place(p.id)}>
            <span>{p.clue}</span>
            <strong>{slots[p.id] ? spec.places.find((x) => x.id === slots[p.id])?.label : "Empty plot"}</strong>
          </button>
        ))}
      </div>
      <div className={`feedback ${msg.startsWith("Yes") ? "good" : ""}`}>{msg}</div>
    </div>
  );
}

function TapsTry({ spec, onDone, onProgress }) {
  const [open, setOpen] = useState(() => spec.taps === 4 ? [true, true, true, true] : Array(spec.taps).fill(true));
  const closed = open.filter((v) => !v).length;
  const saved = closed * 18;

  function close(index) {
    setOpen((current) => {
      const next = [...current];
      next[index] = false;
      onProgress?.({ closed: next.map((isOpen) => !isOpen) });
      if (next.every((v) => !v)) onDone?.();
      return next;
    });
  }

  return (
    <div className="panel">
      <p className="q">{spec.prompt}</p>
      <p className="tiny">Each closed tap saves about 18 litres in this classroom story. Real leaks vary.</p>
      <div className="taps">
        {open.map((isOpen, index) => (
          <button key={index} className={`tap ${isOpen ? "drip" : "shut"}`} type="button" onClick={() => isOpen && close(index)}>
            <span>{isOpen ? "Drip" : "Closed"}</span>
            Tap {index + 1}
          </button>
        ))}
      </div>
      <div className="feedback good">{closed} of {spec.taps} taps closed · about {saved} litres saved in the story</div>
    </div>
  );
}
