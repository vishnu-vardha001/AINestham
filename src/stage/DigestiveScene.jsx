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

export default function DigestiveScene({ foodStep = -1, onOrgan }) {
  const bite = useRef();
  const supply = useRef();
  const active = foodStep >= 0 ? STOPS[Math.min(foodStep, STOPS.length - 1)] : null;
  const feeding = foodStep >= 3;

  useFrame((_, dt) => {
    if (bite.current) {
      if (!active) {
        bite.current.position.set(0, 2.12, 0.42);
      } else {
        const [x, y, z] = active.pos;
        const t = Math.min(1, dt * 3.4);
        bite.current.position.x += (x - bite.current.position.x) * t;
        bite.current.position.y += (y - bite.current.position.y) * t;
        bite.current.position.z += (z + 0.1 - bite.current.position.z) * t;
      }
    }
    if (supply.current) {
      supply.current.rotation.y += dt * (feeding ? 0.9 : 0.15);
    }
  });

  const nutrients = useMemo(
    () => Array.from({ length: 10 }, (_, i) => ({
      a: (i / 10) * Math.PI * 2,
      y: 0.7 + (i % 4) * 0.22,
      r: 0.38 + (i % 3) * 0.08,
    })),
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

      <mesh position={[-0.18, 1.42, 0.12]}>
        <sphereGeometry args={[0.17, 16, 16]} />
        <meshStandardMaterial color="#9eb6d4" transparent opacity={0.38} />
      </mesh>
      <mesh position={[0.18, 1.42, 0.12]}>
        <sphereGeometry args={[0.17, 16, 16]} />
        <meshStandardMaterial color="#9eb6d4" transparent opacity={0.38} />
      </mesh>
      <Html position={[-0.72, 1.46, 0]} center>
        <div className="org-tag dim">Lungs · air</div>
      </Html>
      <mesh position={[0, 1.3, 0.16]}>
        <sphereGeometry args={[0.08, 12, 12]} />
        <meshStandardMaterial color="#d4534a" transparent opacity={0.45} />
      </mesh>
      <Html position={[-0.72, 1.22, 0]} center>
        <div className="org-tag dim">Heart · blood</div>
      </Html>

      <Organ id="mouth" position={[0, 2.02, 0.26]} color="#c45c6a" radius={0.09} active={foodStep === 0} done={foodStep > 0} onOrgan={onOrgan} />
      <Organ id="pipe" position={[0, 1.58, 0.14]} color="#e8a0a8" args={[0.055, 0.48]} cylinder active={foodStep === 1} done={foodStep > 1} onOrgan={onOrgan} />
      <Organ id="stomach" position={[0.18, 1.14, 0.2]} color="#e07a45" radius={0.17} scale={[1.15, 0.85, 1]} active={foodStep === 2} done={foodStep > 2} onOrgan={onOrgan} />
      <Organ id="small" position={[0.02, 0.78, 0.18]} color="#f0b429" torus radius={0.19} active={foodStep === 3} done={foodStep > 3} onOrgan={onOrgan} />
      <Organ id="large" position={[0, 0.48, 0.16]} color="#c46232" torus radius={0.23} active={foodStep === 4} done={foodStep > 4} onOrgan={onOrgan} />

      {STOPS.map((stop, i) => (
        <Html key={stop.id} position={[0.78, stop.pos[1], 0]} center>
          <div className={`org-tag ${foodStep === i ? "on" : foodStep > i ? "done" : ""}`}>{stop.label}</div>
        </Html>
      ))}

      <group ref={supply} visible={feeding}>
        {nutrients.map((n, i) => (
          <mesh key={i} position={[Math.cos(n.a) * n.r, n.y, Math.sin(n.a) * n.r + 0.05]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshStandardMaterial color="#7adf9a" emissive="#3cb464" emissiveIntensity={0.7} />
          </mesh>
        ))}
      </group>
      {feeding && (
        <Html position={[0.9, 0.9, 0]} center>
          <div className="org-tag on">Food supplying the body</div>
        </Html>
      )}

      <mesh ref={bite} position={[0, 2.12, 0.42]} visible={foodStep >= 0} castShadow>
        <sphereGeometry args={[0.075, 12, 12]} />
        <meshStandardMaterial color="#d8b15a" emissive="#c9a227" emissiveIntensity={0.55} />
      </mesh>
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
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onOrgan?.(id);
        }}
      >
        <sphereGeometry args={[Math.max(radius || 0.12, args?.[1] ? 0.18 : 0.16) + 0.08, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
}
