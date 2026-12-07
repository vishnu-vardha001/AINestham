import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { Ground } from "./LabStage.jsx";

const STOPS = [
  { id: "mouth", pos: [0, 2.12, 0.3], label: "Mouth" },
  { id: "pipe", pos: [0, 1.58, 0.18], label: "Food pipe" },
  { id: "stomach", pos: [0.18, 1.14, 0.22], label: "Stomach" },
  { id: "small", pos: [0.02, 0.78, 0.22], label: "Small intestine" },
  { id: "large", pos: [0, 0.48, 0.2], label: "Large intestine" },
];

function along(foodStep) {
  if (foodStep < 0) return STOPS[0].pos;
  if (foodStep >= STOPS.length - 1) return STOPS[STOPS.length - 1].pos;
  const i = Math.floor(foodStep);
  const f = foodStep - i;
  const a = STOPS[i].pos;
  const b = STOPS[i + 1].pos;
  return [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
  ];
}

export default function DigestiveScene({ foodStep = -1, onOrgan }) {
  const bite = useRef();
  const apple = useRef();
  const index = foodStep < 0 ? -1 : Math.min(4, Math.round(foodStep));
  const feeding = foodStep >= 3;
  const flowing = foodStep >= 0;

  useFrame((_, dt) => {
    const t = Math.min(1, dt * 8);
    if (bite.current) {
      const [x, y, z] = along(foodStep);
      bite.current.position.x += (x - bite.current.position.x) * t;
      bite.current.position.y += (y - bite.current.position.y) * t;
      bite.current.position.z += (z + 0.08 - bite.current.position.z) * t;
    }
    if (apple.current) {
      const target = flowing ? [0.05, 2.14, 0.42] : [0.42, 1.55, 0.35];
      apple.current.position.x += (target[0] - apple.current.position.x) * t;
      apple.current.position.y += (target[1] - apple.current.position.y) * t;
      apple.current.position.z += (target[2] - apple.current.position.z) * t;
      apple.current.visible = foodStep < 0.25;
    }
  });

  const trail = useMemo(
    () => Array.from({ length: 18 }, (_, i) => i / 17 * 4),
    [],
  );

  return (
    <group scale={0.92} position={[0, 0.05, 0]}>
      <Ground color="#d7eee4" />

      <mesh position={[-0.48, 1.05, -0.05]} rotation={[0, 0, 0.55]} castShadow>
        <capsuleGeometry args={[0.09, 0.78, 4, 10]} />
        <meshStandardMaterial color="#f0c7a0" />
      </mesh>
      <mesh position={[0.48, 1.05, -0.05]} rotation={[0, 0, -0.55]} castShadow>
        <capsuleGeometry args={[0.09, 0.78, 4, 10]} />
        <meshStandardMaterial color="#f0c7a0" />
      </mesh>
      <mesh position={[-0.16, 0.28, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.58, 4, 10]} />
        <meshStandardMaterial color="#2f5f8a" />
      </mesh>
      <mesh position={[0.16, 0.28, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.58, 4, 10]} />
        <meshStandardMaterial color="#2f5f8a" />
      </mesh>

      <mesh position={[0, 2.18, 0]} castShadow>
        <sphereGeometry args={[0.28, 28, 28]} />
        <meshStandardMaterial color="#f0c7a0" roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.38, -0.02]}>
        <sphereGeometry args={[0.22, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#4a3426" />
      </mesh>
      <mesh position={[-0.08, 2.2, 0.22]}>
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshStandardMaterial color="#2a241c" />
      </mesh>
      <mesh position={[0.08, 2.2, 0.22]}>
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshStandardMaterial color="#2a241c" />
      </mesh>
      <mesh position={[0, 1.88, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.14, 0.18, 16]} />
        <meshStandardMaterial color="#f0c7a0" />
      </mesh>

      <mesh position={[0, 1.12, -0.28]} castShadow>
        <boxGeometry args={[0.82, 1.55, 0.16]} />
        <meshStandardMaterial color="#e7b48c" roughness={0.7} />
      </mesh>
      <mesh position={[-0.4, 1.12, -0.08]}>
        <boxGeometry args={[0.08, 1.5, 0.42]} />
        <meshStandardMaterial color="#f0c7a0" />
      </mesh>
      <mesh position={[0.4, 1.12, -0.08]}>
        <boxGeometry args={[0.08, 1.5, 0.42]} />
        <meshStandardMaterial color="#f0c7a0" />
      </mesh>

      {STOPS.slice(0, -1).map((stop, i) => {
        const a = stop.pos;
        const b = STOPS[i + 1].pos;
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        const dy = b[1] - a[1];
        const dx = b[0] - a[0];
        const len = Math.hypot(dx, dy, b[2] - a[2]);
        const rotZ = Math.atan2(dx, dy);
        return (
          <mesh key={stop.id} position={mid} rotation={[0, 0, -rotZ]}>
            <cylinderGeometry args={[0.045, 0.045, len, 10]} />
            <meshStandardMaterial color={foodStep >= i ? "#e07a45" : "#f4c4b0"} />
          </mesh>
        );
      })}

      <Organ id="mouth" position={[0, 2.02, 0.26]} color="#c45c6a" radius={0.09} active={index === 0} done={index > 0} onOrgan={onOrgan} />
      <Organ id="pipe" position={[0, 1.58, 0.14]} color="#e8a0a8" args={[0.055, 0.48]} cylinder active={index === 1} done={index > 1} onOrgan={onOrgan} />
      <Organ id="stomach" position={[0.18, 1.14, 0.2]} color="#e07a45" radius={0.17} scale={[1.15, 0.85, 1]} active={index === 2} done={index > 2} onOrgan={onOrgan} />
      <Organ id="small" position={[0.02, 0.78, 0.18]} color="#f0b429" torus radius={0.19} active={index === 3} done={index > 3} onOrgan={onOrgan} />
      <Organ id="large" position={[0, 0.48, 0.16]} color="#c46232" torus radius={0.23} active={index === 4} done={index > 4} onOrgan={onOrgan} />

      {STOPS.map((stop, i) => (
        <Html key={stop.id} position={[0.78, stop.pos[1], 0]} center>
          <div className={`org-tag ${index === i ? "on" : index > i ? "done" : ""}`}>{stop.label}</div>
        </Html>
      ))}

      {flowing && trail.filter((p) => p <= foodStep).map((p) => {
        const [x, y, z] = along(p);
        return (
          <mesh key={p} position={[x, y, z + 0.05]}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshStandardMaterial color="#d8b15a" transparent opacity={0.35} />
          </mesh>
        );
      })}

      <group ref={apple}>
        <mesh castShadow>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color="#d4534a" />
        </mesh>
        <mesh position={[0.02, 0.07, 0]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshStandardMaterial color="#3cba6a" />
        </mesh>
      </group>

      <mesh ref={bite} position={[0, 2.12, 0.42]} visible={flowing} castShadow>
        <sphereGeometry args={[0.075, 12, 12]} />
        <meshStandardMaterial color="#d8b15a" emissive="#c9a227" emissiveIntensity={0.7} />
      </mesh>

      {feeding && (
        <Html position={[0.9, 0.9, 0]} center>
          <div className="org-tag on">Food supplying the body</div>
        </Html>
      )}
    </group>
  );
}

function Organ({ id, position, radius = 0.12, args, color, active, done, onOrgan, cylinder, torus, scale }) {
  return (
    <group position={position} scale={scale || [1, 1, 1]}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onOrgan?.(id);
        }}
        castShadow
      >
        {cylinder ? <cylinderGeometry args={[args[0], args[0], args[1], 14]} /> : null}
        {torus ? <torusGeometry args={[radius * 0.68, radius * 0.24, 10, 22]} /> : null}
        {!cylinder && !torus ? <sphereGeometry args={[radius, 18, 18]} /> : null}
        <meshStandardMaterial
          color={color}
          emissive={active ? color : "#000"}
          emissiveIntensity={active ? 0.6 : 0}
          roughness={0.45}
          opacity={done || active ? 1 : 0.9}
          transparent
        />
      </mesh>
    </group>
  );
}
