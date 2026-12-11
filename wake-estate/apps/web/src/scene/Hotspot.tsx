import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { HotspotDef } from '../content/showroom';

/** 바닥의 빛나는 원. 누르면 그 자리로 이동한다. */
export function Hotspot({ def, active, onSelect }: { def: HotspotDef; active: boolean; onSelect: (h: HotspotDef) => void }) {
  const ring = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const s = 1 + Math.sin(clock.elapsedTime * 2.4) * 0.08;
    ring.current.scale.setScalar(s);
  });
  if (active) return null;
  return (
    <group position={[def.position[0], 0.012, def.position[2]]}>
      <mesh
        ref={ring}
        rotation-x={-Math.PI / 2}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(def);
        }}
        onPointerOver={() => {
          setHover(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = '';
        }}
      >
        <ringGeometry args={[0.26, 0.36, 48]} />
        <meshBasicMaterial color={hover ? '#fff2cf' : '#e8c77f'} transparent opacity={0.9} toneMapped={false} />
      </mesh>
      {/* 누르기 쉽게 큰 투명 판 */}
      <mesh
        rotation-x={-Math.PI / 2}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(def);
        }}
      >
        <circleGeometry args={[0.6, 24]} />
        <meshBasicMaterial transparent opacity={0.08} color="#e8c77f" depthWrite={false} />
      </mesh>
    </group>
  );
}
