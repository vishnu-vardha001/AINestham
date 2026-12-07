import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { Ground } from "./LabStage.jsx";
import DigestiveScene from "./DigestiveScene.jsx";

export default function TopicScene({ labId, play = {}, onOrgan, onTap }) {
  if (labId === "space") return <SpaceScene order={play.order || []} onTap={onTap} />;
  if (labId === "organs") return <DigestiveScene foodStep={play.foodStep ?? -1} onOrgan={onOrgan} />;
  if (labId === "helpers") return <VillageScene placed={play.placed || {}} onTap={onTap} />;
  if (labId === "water") return <TapsScene closed={play.closed || []} onTap={onTap} />;
  if (labId === "clothes") return <ClothScene filled={play.filled} lastBin={play.lastBin} lastOk={play.lastOk} onTap={onTap} />;
  if (labId === "climate") return <BinsScene play={play} onTap={onTap} />;
  if (labId === "world") return <TradeScene filled={play.filled} lastBin={play.lastBin} lastOk={play.lastOk} onTap={onTap} />;
  return <SpaceScene order={play.order || []} onTap={onTap} />;
}

function Tag({ children, hot, done }) {
  return <div className={`org-tag ${hot ? "on" : done ? "done" : ""}`}>{children}</div>;
}

function House({ position, color = "#f2d15a" }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[0.9, 0.9, 0.7]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 1.05, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[0.72, 0.45, 4]} />
        <meshStandardMaterial color="#c45c3a" />
      </mesh>
    </group>
  );
}

function BinsScene({ play, onTap }) {
  const bins = [
    { id: "wet", color: "#3cb464", label: "Wet / compost", x: -1.5 },
    { id: "dry", color: "#4aa3c7", label: "Dry / recycle", x: 0 },
    { id: "harm", color: "#d4534a", label: "Harmful", x: 1.5 },
  ];
  const placed = play.bins || {};
  const plasticOnSoil = Boolean(placed.bottle);
  return (
    <group>
      <Ground color="#cfe0d4" />
      {bins.map((bin) => {
        const count = Object.values(placed).filter((row) => row.bin === bin.id).length;
        return (
          <group key={bin.id} position={[bin.x, 0, 0]}>
            <mesh
              position={[0, 0.45, 0]}
              castShadow
              onClick={(e) => { e.stopPropagation(); onTap?.({ type: "bin", id: bin.id }); }}
            >
              <cylinderGeometry args={[0.42, 0.36, 0.9, 18]} />
              <meshStandardMaterial color={bin.color} roughness={0.4} emissive={count ? bin.color : "#000"} emissiveIntensity={count ? 0.18 : 0} />
            </mesh>
            {count > 0 && (
              <mesh position={[0, 0.95, 0]}>
                <sphereGeometry args={[0.12 + count * 0.04, 10, 10]} />
                <meshStandardMaterial color="#f4f0e6" />
              </mesh>
            )}
            <Html position={[0, 1.35, 0]} center>
              <div className={`org-tag ${count ? "done" : ""}`} onClick={() => onTap?.({ type: "bin", id: bin.id })}>{bin.label}</div>
            </Html>
          </group>
        );
      })}
      <mesh position={[0, 0.02, 1.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.7, 20]} />
        <meshStandardMaterial color={plasticOnSoil ? "#8d8a7a" : "#7cb342"} />
      </mesh>
      {plasticOnSoil && (
        <mesh position={[0, 0.08, 1.35]} rotation={[-Math.PI / 2, 0, 0.2]}>
          <planeGeometry args={[1.1, 0.9]} />
          <meshStandardMaterial color="#9ad0e8" transparent opacity={0.55} />
        </mesh>
      )}
      <Html position={[0, 0.55, 1.7]} center>
        <Tag hot={plasticOnSoil}>{plasticOnSoil ? "Plastic on soil (simulated)" : "Garden soil"}</Tag>
      </Html>
    </group>
  );
}

function ClothScene({ filled = 0, lastBin, onTap }) {
  const hanging = [
    ["#f4f0e6", "Cotton"],
    ["#c9a227", "Silk"],
    ["#5b8def", "Wool"],
    ["#d4534a", "Nylon"],
  ];
  return (
    <group>
      <Ground color="#efe6d6" />
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 3.2, 8]} />
        <meshStandardMaterial color="#8d6b45" />
      </mesh>
      {hanging.map(([c, name], i) => (
        <mesh key={name} position={[-1.2 + i * 0.8, filled > i + 1 ? 0.35 : 0.85, 0.05]} castShadow>
          <boxGeometry args={[0.5, 1.05, 0.06]} />
          <meshStandardMaterial color={c} roughness={0.8} />
        </mesh>
      ))}
      {[
        { id: "natural", x: -1.2, color: "#8ec75a", label: "Natural" },
        { id: "artificial", x: 1.2, color: "#5b8def", label: "Artificial" },
      ].map((bin) => (
        <group key={bin.id} position={[bin.x, 0, 1.1]}>
          <mesh
            position={[0, 0.28, 0]}
            onClick={(e) => { e.stopPropagation(); onTap?.({ type: "bin", id: bin.id }); }}
          >
            <cylinderGeometry args={[0.45, 0.38, 0.4, 16]} />
            <meshStandardMaterial color={bin.color} emissive={lastBin === bin.id ? bin.color : "#000"} emissiveIntensity={lastBin === bin.id ? 0.25 : 0} />
          </mesh>
          <Html position={[0, 0.75, 0]} center>
            <div className={`org-tag ${lastBin === bin.id ? "on" : ""}`} onClick={() => onTap?.({ type: "bin", id: bin.id })}>{bin.label}</div>
          </Html>
        </group>
      ))}
    </group>
  );
}

function Drip({ visible }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (!ref.current || !visible) return;
    ref.current.position.y -= dt * 1.1;
    if (ref.current.position.y < 0.12) ref.current.position.y = 0.72;
  });
  return (
    <mesh ref={ref} position={[0.1, 0.55, 0.14]} visible={visible}>
      <sphereGeometry args={[0.045, 8, 8]} />
      <meshStandardMaterial color="#4aa3c7" transparent opacity={0.85} />
    </mesh>
  );
}

function TapsScene({ closed = [], onTap }) {
  const saved = closed.filter(Boolean).length;
  const water = 0.15 + saved * 0.16;
  return (
    <group>
      <Ground color="#d7e4ee" />
      {[-1.35, -0.45, 0.45, 1.35].map((x, i) => (
        <group key={x} position={[x, 0, 0.2]}>
          <mesh
            position={[0, 0.35, 0]}
            castShadow
            onClick={(e) => { e.stopPropagation(); onTap?.({ type: "tap", index: i }); }}
          >
            <cylinderGeometry args={[0.28, 0.32, 0.7, 16]} />
            <meshStandardMaterial color={closed[i] ? "#9ad6b8" : "#cfd8e0"} metalness={0.4} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.4, 10]} />
            <meshStandardMaterial color="#7ec8e3" />
          </mesh>
          <Drip visible={!closed[i]} />
          <Html position={[0, 1.25, 0]} center>
            <div className={`org-tag ${closed[i] ? "done" : "on"}`} onClick={() => onTap?.({ type: "tap", index: i })}>
              {closed[i] ? `Tap ${i + 1} closed` : `Tap ${i + 1} dripping`}
            </div>
          </Html>
        </group>
      ))}
      <mesh position={[0, 0.45, -1.15]} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.9, 20]} />
        <meshStandardMaterial color="#8aa4b8" metalness={0.3} />
      </mesh>
      <mesh position={[0, water / 2, -1.15]}>
        <cylinderGeometry args={[0.48, 0.48, water, 20]} />
        <meshStandardMaterial color="#4aa3c7" transparent opacity={0.7} />
      </mesh>
      <Html position={[0, 1.15, -1.15]} center>
        <Tag hot={saved > 0}>Saved water (story) · {saved * 18} L</Tag>
      </Html>
    </group>
  );
}

function VillageScene({ placed = {}, onTap }) {
  const spots = [
    ["school", [-1.6, 0, 0.4], "#7eb6e0", "School"],
    ["hospital", [0, 0, -0.6], "#e07a45", "Hospital"],
    ["bank", [1.6, 0, 0.3], "#f2d15a", "Bank"],
    ["post", [-0.7, 0, 1.1], "#8ec75a", "Post"],
    ["police", [0.8, 0, 1.1], "#5a7184", "Police"],
  ];
  return (
    <group>
      <Ground />
      {spots.map(([id, pos, color, label]) => (
        <group key={id} position={pos}>
          {placed[id] ? (
            <House position={[0, 0, 0]} color={color} />
          ) : (
            <mesh
              position={[0, 0.04, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              onClick={(e) => { e.stopPropagation(); onTap?.({ type: "place", id }); }}
            >
              <circleGeometry args={[0.4, 16]} />
              <meshStandardMaterial color="#d7dde3" />
            </mesh>
          )}
          <Html position={[0, placed[id] ? 1.45 : 0.35, 0]} center>
            <div className={`org-tag ${placed[id] ? "done" : ""}`} onClick={() => onTap?.({ type: "place", id })}>{label}</div>
          </Html>
        </group>
      ))}
      <mesh position={[0.2, 0.04, 0.7]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <planeGeometry args={[3.4, 0.4]} />
        <meshStandardMaterial color="#b7c0c8" />
      </mesh>
    </group>
  );
}

function TradeScene({ filled = 0, lastBin, onTap }) {
  const vehicles = [
    { id: "cycle", pos: [-2.1, 0, 0], color: "#5a7184", label: "Cycle / cart" },
    { id: "lorry", pos: [-0.55, 0, 0.2], color: "#f2d15a", label: "Lorry / train" },
    { id: "ship", pos: [0.95, 0, -0.1], color: "#4aa3c7", label: "Ship" },
    { id: "air", pos: [2.2, 0.15, 0.15], color: "#d8dce0", label: "Aeroplane" },
  ];
  return (
    <group>
      <Ground color="#c9d6c0" />
      {vehicles.map((v) => (
        <group key={v.id} position={v.pos}>
          <mesh
            position={[0, v.id === "air" ? 0.35 : 0.22, 0]}
            rotation={[0, 0.2, 0]}
            castShadow
            onClick={(e) => { e.stopPropagation(); onTap?.({ type: "bin", id: v.id }); }}
          >
            <boxGeometry args={v.id === "ship" ? [1.35, 0.28, 0.42] : [0.95, 0.32, 0.42]} />
            <meshStandardMaterial color={v.color} emissive={lastBin === v.id ? v.color : "#000"} emissiveIntensity={lastBin === v.id ? 0.22 : 0} />
          </mesh>
          {lastBin === v.id && (
            <mesh position={[0, 0.55, 0]}>
              <boxGeometry args={[0.28, 0.22, 0.22]} />
              <meshStandardMaterial color="#c45c3a" />
            </mesh>
          )}
          <Html position={[0, 0.95, 0]} center>
            <div className={`org-tag ${lastBin === v.id ? "on" : filled ? "done" : ""}`} onClick={() => onTap?.({ type: "bin", id: v.id })}>{v.label}</div>
          </Html>
        </group>
      ))}
    </group>
  );
}

function SpaceScene({ order = [], onTap }) {
  const planets = [
    { id: "mer", color: "#b0b0b0", r: 0.08, d: 0.7, label: "Mercury" },
    { id: "ven", color: "#e0c08a", r: 0.11, d: 1.05, label: "Venus" },
    { id: "ear", color: "#3d8fdc", r: 0.13, d: 1.45, label: "Earth" },
    { id: "mar", color: "#d4534a", r: 0.1, d: 1.85, label: "Mars" },
    { id: "jup", color: "#d4a574", r: 0.22, d: 2.4, label: "Jupiter" },
    { id: "sat", color: "#e6d5a5", r: 0.2, d: 3.05, label: "Saturn" },
    { id: "ura", color: "#7ec8e3", r: 0.14, d: 3.55, label: "Uranus" },
    { id: "nep", color: "#4a6fa5", r: 0.14, d: 4.05, label: "Neptune" },
  ];
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.42, 32, 32]} />
        <meshStandardMaterial color="#ffe08a" emissive="#ffcc55" emissiveIntensity={1.1} />
      </mesh>
      <Html position={[0, 0.7, 0]} center>
        <Tag>Sun (star)</Tag>
      </Html>
      {planets.map((p) => {
        const lit = order.includes(p.id);
        const hot = order[order.length - 1] === p.id;
        return (
          <group key={p.id} position={[p.d, 0.05, 0]}>
            <mesh
              castShadow
              onClick={(e) => { e.stopPropagation(); onTap?.({ type: "seq", id: p.id }); }}
            >
              <sphereGeometry args={[p.r, 16, 16]} />
              <meshStandardMaterial color={p.color} emissive={lit ? p.color : "#000"} emissiveIntensity={lit ? 0.4 : 0} opacity={lit ? 1 : 0.45} transparent />
            </mesh>
            {p.id === "sat" && lit && (
              <mesh rotation={[Math.PI / 2.4, 0, 0]}>
                <torusGeometry args={[0.32, 0.025, 8, 24]} />
                <meshStandardMaterial color="#e6d5a5" />
              </mesh>
            )}
            {p.id === "ear" && lit && (
              <mesh position={[0.22, 0.08, 0]}>
                <sphereGeometry args={[0.035, 8, 8]} />
                <meshStandardMaterial color="#d8dce0" />
              </mesh>
            )}
            <Html position={[0, p.r + 0.28, 0]} center>
              <div className={`org-tag ${hot ? "on" : lit ? "done" : ""}`} onClick={() => onTap?.({ type: "seq", id: p.id })}>{p.label}</div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}
