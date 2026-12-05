import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Ground } from "./LabStage.jsx";

function Car({ position, color, moving }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (!moving || !ref.current) return;
    ref.current.position.x += dt * 1.6;
    if (ref.current.position.x > 4) ref.current.position.x = -4;
  });
  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.28, 0]} castShadow>
        <boxGeometry args={[0.9, 0.28, 0.46]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={[-0.08, 0.46, 0]} castShadow>
        <boxGeometry args={[0.46, 0.2, 0.42]} />
        <meshStandardMaterial color="#d9eefc" />
      </mesh>
      {[-0.28, 0.28].map((x) =>
        [-0.22, 0.22].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.12, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.08, 12]} />
            <meshStandardMaterial color="#1b2430" />
          </mesh>
        ))
      )}
    </group>
  );
}

export default function RoadScene({ vehicle = "red", walker = "wait", crossing = false, moving = false }) {
  const red = vehicle === "red";
  const amber = vehicle === "amber";
  const green = vehicle === "green";
  return (
    <group>
      <Ground color="#d5dde4" />
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 2.2]} />
        <meshStandardMaterial color="#4d5560" />
      </mesh>
      {[-0.7, -0.35, 0, 0.35, 0.7].map((x) => (
        <mesh key={x} position={[x, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.18, 1.8]} />
          <meshStandardMaterial color="#f4f6f8" />
        </mesh>
      ))}
      <Car position={[-2.2, 0.08, 0.55]} color="#7eb6e0" moving={moving} />
      <Car position={[1.4, 0.08, 0.55]} color="#f2d15a" moving={moving} />
      <Car position={[2.8, 0.08, -0.55]} color="#ef8b6a" moving={moving} />

      <group position={[-1.15, 0, -1.15]}>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 1.4, 10]} />
          <meshStandardMaterial color="#1b2430" />
        </mesh>
        <mesh position={[0, 1.45, 0]} castShadow>
          <boxGeometry args={[0.28, 0.72, 0.2]} />
          <meshStandardMaterial color="#1b2430" />
        </mesh>
        <mesh position={[0, 1.68, 0.12]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color={red ? "#e24b4b" : "#5a3030"} emissive={red ? "#ff3333" : "#000"} emissiveIntensity={red ? 0.8 : 0} />
        </mesh>
        <mesh position={[0, 1.45, 0.12]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color={amber ? "#f0b429" : "#5a4a28"} emissive={amber ? "#ffaa00" : "#000"} emissiveIntensity={amber ? 0.7 : 0} />
        </mesh>
        <mesh position={[0, 1.22, 0.12]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshStandardMaterial color={green ? "#3cba6a" : "#234232"} emissive={green ? "#22cc55" : "#000"} emissiveIntensity={green ? 0.7 : 0} />
        </mesh>
      </group>

      <group position={[1.2, 0, -1.1]}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <boxGeometry args={[0.32, 0.55, 0.12]} />
          <meshStandardMaterial color="#1b2430" />
        </mesh>
        <mesh position={[0, 1.02, 0.08]}>
          <circleGeometry args={[0.08, 16]} />
          <meshStandardMaterial color={walker === "wait" ? "#e24b4b" : "#5a3030"} />
        </mesh>
        <mesh position={[0, 0.78, 0.08]}>
          <circleGeometry args={[0.08, 16]} />
          <meshStandardMaterial color={walker === "walk" ? "#3cba6a" : "#234232"} />
        </mesh>
      </group>

      <group position={crossing ? [0, 0.08, 0] : [-1.6, 0.08, 1.15]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#10243a" />
        </mesh>
        <mesh position={[0, 0.28, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.28, 6, 12]} />
          <meshStandardMaterial color="#0e8f78" />
        </mesh>
      </group>
    </group>
  );
}
