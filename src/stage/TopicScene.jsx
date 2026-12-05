import { Ground } from "./LabStage.jsx";

export default function TopicScene({ labId }) {
  if (labId === "space") return <SpaceScene />;
  if (labId === "organs") return <BodyScene />;
  if (labId === "helpers") return <VillageScene />;
  if (labId === "water") return <TapsScene />;
  if (labId === "clothes") return <ClothScene />;
  if (labId === "climate") return <BinsScene />;
  if (labId === "migration") return <MoveScene />;
  if (labId === "world") return <TradeScene />;
  if (labId === "freedom") return <PillarScene />;
  return <SpaceScene />;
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

function MoveScene() {
  return (
    <group>
      <Ground />
      <House position={[-1.8, 0, 0]} color="#7eb6e0" />
      <House position={[1.8, 0, 0.3]} color="#f2d15a" />
      <mesh position={[0, 0.05, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.6, 0.35]} />
        <meshStandardMaterial color="#c4b08a" />
      </mesh>
      <mesh position={[0, 0.35, 0.1]} castShadow>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#0e8f78" />
      </mesh>
    </group>
  );
}

function BinsScene() {
  const colors = ["#3cb464", "#4aa3c7", "#d4534a"];
  return (
    <group>
      <Ground color="#cfe0d4" />
      {colors.map((c, i) => (
        <mesh key={c} position={[-1.2 + i * 1.2, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.32, 0.9, 18]} />
          <meshStandardMaterial color={c} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function ClothScene() {
  const colors = ["#f4f0e6", "#c9a227", "#5b8def", "#d4534a"];
  return (
    <group>
      <Ground color="#efe6d6" />
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 3.2, 8]} />
        <meshStandardMaterial color="#8d6b45" />
      </mesh>
      {colors.map((c, i) => (
        <mesh key={c} position={[-1.2 + i * 0.8, 0.85, 0.05]} castShadow>
          <boxGeometry args={[0.55, 1.1, 0.06]} />
          <meshStandardMaterial color={c} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function BodyScene() {
  return (
    <group>
      <Ground color="#dceee6" />
      <mesh position={[0, 1.55, 0]} castShadow>
        <sphereGeometry args={[0.28, 20, 20]} />
        <meshStandardMaterial color="#f0c7a0" />
      </mesh>
      <mesh position={[0, 0.85, 0]} castShadow>
        <capsuleGeometry args={[0.32, 0.7, 6, 16]} />
        <meshStandardMaterial color="#0e8f78" />
      </mesh>
      <mesh position={[0, 0.95, 0.2]}>
        <sphereGeometry args={[0.16, 12, 12]} />
        <meshStandardMaterial color="#e07a45" />
      </mesh>
    </group>
  );
}

function TapsScene() {
  return (
    <group>
      <Ground color="#d7e4ee" />
      {[-1.2, -0.4, 0.4, 1.2].map((x, i) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.32, 0.7, 16]} />
            <meshStandardMaterial color="#cfd8e0" metalness={0.4} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.4, 10]} />
            <meshStandardMaterial color="#7ec8e3" />
          </mesh>
          <mesh position={[0.12, 0.62, 0.12]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color="#4aa3c7" transparent opacity={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function VillageScene() {
  return (
    <group>
      <Ground />
      <House position={[-1.6, 0, 0.4]} color="#7eb6e0" />
      <House position={[0, 0, -0.6]} color="#e07a45" />
      <House position={[1.6, 0, 0.3]} color="#f2d15a" />
      <mesh position={[0.2, 0.04, 0.7]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <planeGeometry args={[3.4, 0.4]} />
        <meshStandardMaterial color="#b7c0c8" />
      </mesh>
    </group>
  );
}

function TradeScene() {
  return (
    <group>
      <Ground color="#c9d6c0" />
      <mesh position={[-1.5, 0.28, 0]} castShadow>
        <boxGeometry args={[1.1, 0.4, 0.5]} />
        <meshStandardMaterial color="#5a7184" />
      </mesh>
      <mesh position={[0.2, 0.22, 0.4]} rotation={[0, 0.4, 0]} castShadow>
        <boxGeometry args={[0.9, 0.28, 0.46]} />
        <meshStandardMaterial color="#f2d15a" />
      </mesh>
      <mesh position={[1.7, 0.2, -0.2]} rotation={[0, 0.2, 0.1]} castShadow>
        <boxGeometry args={[1.4, 0.22, 0.4]} />
        <meshStandardMaterial color="#4aa3c7" />
      </mesh>
    </group>
  );
}

function PillarScene() {
  return (
    <group>
      <Ground color="#e8dfc8" />
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[-1.6 + i * 0.8, 0.55 + i * 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.18, 1.1 + i * 0.12, 12]} />
          <meshStandardMaterial color={i === 3 ? "#0e8f78" : "#d8c49a"} />
        </mesh>
      ))}
    </group>
  );
}

function SpaceScene() {
  const planets = [
    ["#b0b0b0", 0.08, 0.7],
    ["#e0c08a", 0.11, 1.05],
    ["#3d8fdc", 0.13, 1.45],
    ["#d4534a", 0.1, 1.85],
    ["#d4a574", 0.22, 2.4],
    ["#e6d5a5", 0.2, 3.05],
    ["#7ec8e3", 0.14, 3.55],
    ["#4a6fa5", 0.14, 4.05],
  ];
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.42, 32, 32]} />
        <meshStandardMaterial color="#ffe08a" emissive="#ffcc55" emissiveIntensity={1.1} />
      </mesh>
      {planets.map(([color, r, d], i) => (
        <mesh key={i} position={[d, 0.05 * (i % 3), 0]} castShadow>
          <sphereGeometry args={[r, 16, 16]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
    </group>
  );
}
