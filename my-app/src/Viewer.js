import React, { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import {
  useGLTF,
  Environment,
  ContactShadows,
  OrbitControls,
  Center,
} from "@react-three/drei";
import * as THREE from "three";

// 1. Import model (Vite sẽ tự xử lý hash và đường dẫn chuẩn)
import modelPath from "./assets/model_7168f68f.glb";

// Component nạp Model
function Model({ url }) {
  // useGLTF đã bao gồm sẵn GLTFLoader bên trong
  const { scene } = useGLTF(url);

  // Dùng useEffect để xử lý traverse sau khi model load xong
  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        // Bật đổ bóng cho mesh
        child.castShadow = true;
        child.receiveShadow = true;

        if (child.material.map) {
          // Three.js hiện đại dùng .colorSpace thay vì .encoding
          child.material.map.colorSpace = THREE.SRGBColorSpace;
          child.material.map.anisotropy = 16;
          child.material.map.needsUpdate = true;
        }
      }
    });
  }, [scene]);

  return <primitive object={scene} scale={1} />;
}

export default function Viewer() {
  return (
    <div style={{ width: "100vw", height: "100vh", background: "#f0f0f0" }}>
      <Canvas
        shadows
        camera={{ position: [0, 2, 5], fov: 45 }}
        gl={{
          antialias: true,
          // NeutralToneMapping giúp màu sắc trung thực, không bị quá rực
          toneMapping: THREE.NeutralToneMapping,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        <Suspense fallback={null}>
          {/* Ánh sáng môi trường */}
          <Environment preset="city" />

          <group position={[0, -1, 0]}>
            <Center>
              <Model url={modelPath} />
            </Center>
            {/* Đổ bóng mềm dưới chân model */}
            <ContactShadows
              opacity={0.4}
              scale={10}
              blur={2}
              far={4.5}
              resolution={256}
              color="#000000"
            />
          </group>

          <OrbitControls
            makeDefault
            minPolarAngle={0}
            maxPolarAngle={Math.PI / 1.75}
          />
        </Suspense>

        <ambientLight intensity={0.5} />
        <spotLight
          position={[10, 10, 10]}
          angle={0.15}
          penumbra={1}
          castShadow
        />
      </Canvas>
    </div>
  );
}

// Preload giúp tăng tốc độ hiển thị khi component render
useGLTF.preload(modelPath);
