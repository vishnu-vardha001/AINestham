import { useMemo } from "react";
import { Ground } from "./LabStage.jsx";

export default function PlantScene({ water, compost, light, day, height, sprout, leaf, wilt }) {
  const stem = sprout ? Math.max(0.35, height * 0.14) : 0.05;
  const night = light === "dark";
  const soil = water === "none" ? "#d2b48c" : water === "flood" ? "#2c4a3c" : "#5c3a22";
  const waterTop = water === "flood" ? 0.22 : water === "right" ? 0.05 : 0;
  const tilt = wilt ? 0.28 : 0;
  const leafColor = leaf || "#3cb464";
  const compostBalls = useMemo(() => {
    if (compost !== "little" && compost !== "much") return [];
    const n = compost === "much" ? 10 : 4;
    return Array.from({ length: n }, (_, i) => ({
      x: Math.cos(i * 1.7) * 0.22,
      z: Math.sin(i * 1.7) * 0.22,
      r: compost === "much" ? 0.06 : 0.04,
    }));
  }, [compost]);

  return (
    <group>
      <Ground color={night ? "#355238" : "#8ec75a"} />
      {!night && (
        <mesh position={[2.4, 2.3, -1.4]}>
          <sphereGeometry args={[0.38, 32, 32]} />
          <meshStandardMaterial color="#ffe08a" emissive="#ffcc55" emissiveIntensity={0.7} />
        </mesh>
      )}
      <mesh position={[-1.7, 0.55, -0.2]} castShadow>
        <cylinderGeometry args={[0.18, 0.22, 1.1, 16]} />
        <meshStandardMaterial color="#7ec8e3" roughness={0.25} metalness={0.15} />
      </mesh>
      <mesh position={[-1.7, 1.18, -0.05]} rotation={[0.4, 0, 0.6]} castShadow>
        <torusGeometry args={[0.22, 0.05, 10, 18, Math.PI]} />
        <meshStandardMaterial color="#7ec8e3" />
      </mesh>
      {(water === "right" || water === "flood") &&
        [0, 1, 2].map((i) => (
          <mesh key={i} position={[-1.55, 0.2 + i * 0.12, 0.15]}>
            <sphereGeometry args={[0.05, 10, 10]} />
            <meshStandardMaterial color="#4aa3c7" transparent opacity={0.7} />
          </mesh>
        ))}

      <group position={[0.35, 0, 0.15]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.55, 0.42, 0.85, 24]} />
          <meshStandardMaterial color="#e07a45" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.86, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.5, 24]} />
          <meshStandardMaterial color={soil} roughness={1} />
        </mesh>
        {waterTop > 0 && (
          <mesh position={[0, 0.9 + waterTop * 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[water === "flood" ? 0.48 : 0.36, 24]} />
            <meshStandardMaterial color={water === "flood" ? "#3d8eb0" : "#8fd4ee"} transparent opacity={water === "flood" ? 0.85 : 0.55} />
          </mesh>
        )}
        {water === "none" && (
          <mesh position={[0.08, 0.9, 0.02]} rotation={[-Math.PI / 2, 0, 0.4]}>
            <planeGeometry args={[0.55, 0.02]} />
            <meshStandardMaterial color="#8a6840" />
          </mesh>
        )}
        {compostBalls.map((b, i) => (
          <mesh key={i} position={[b.x, 0.9, b.z]}>
            <sphereGeometry args={[b.r, 8, 8]} />
            <meshStandardMaterial color="#6b4a22" />
          </mesh>
        ))}
        {!sprout && (
          <mesh position={[0, 0.92, 0]}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshStandardMaterial color="#d8b15a" />
          </mesh>
        )}
        {sprout && (
          <group position={[0, 0.9, 0]} rotation={[0, 0, tilt]}>
            <mesh position={[0, stem / 2, 0]} castShadow>
              <cylinderGeometry args={[0.035, 0.05, stem, 8]} />
              <meshStandardMaterial color={night ? "#b7c48a" : compost === "much" ? "#b8a04a" : "#2f7d32"} />
            </mesh>
            <mesh position={[-0.16, stem * 0.55, 0.04]} rotation={[0.4, 0, 0.8]} castShadow>
              <sphereGeometry args={[0.13, 12, 8]} />
              <meshStandardMaterial color={leafColor} />
            </mesh>
            <mesh position={[0.16, stem * 0.62, 0.02]} rotation={[0.3, 0, -0.7]} castShadow>
              <sphereGeometry args={[0.14, 12, 8]} />
              <meshStandardMaterial color={leafColor} />
            </mesh>
            {day >= 7 && (
              <mesh position={[0, stem + 0.08, 0]} castShadow>
                <sphereGeometry args={[0.11, 12, 12]} />
                <meshStandardMaterial color={leafColor} />
              </mesh>
            )}
          </group>
        )}
      </group>
    </group>
  );
}
