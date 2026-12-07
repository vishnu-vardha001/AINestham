import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";

export default function LabStage({ children, camera = [4.6, 2.8, 5.4], night = false, lookAt = [0, 0.7, 0] }) {
  return (
    <div className="stage3d">
      <Canvas shadows camera={{ position: camera, fov: 40 }} dpr={[1, 1.6]}>
        <color attach="background" args={[night ? "#1a2d4a" : "#eaf7f2"]} />
        <fog attach="fog" args={[night ? "#1a2d4a" : "#eaf7f2", 10, 22]} />
        <ambientLight intensity={night ? 0.25 : 0.75} />
        <hemisphereLight args={night ? ["#8aa4c8", "#223322", 0.3] : ["#fff6c8", "#8fbc8f", 0.45]} />
        <directionalLight
          position={[6, 9, 5]}
          intensity={night ? 0.4 : 1.35}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <Suspense fallback={null}>{children}</Suspense>
        <ContactShadows position={[0, 0, 0]} opacity={0.38} scale={14} blur={2.2} far={4} />
        <OrbitControls
          makeDefault
          enablePan={false}
          minDistance={3.4}
          maxDistance={11}
          maxPolarAngle={Math.PI / 2.12}
          target={lookAt}
        />
      </Canvas>
      <p className="look">Drag to look around. Tap objects in the picture to try it.</p>
    </div>
  );
}

export function Ground({ color = "#9ccc65" }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[8, 48]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  );
}
