import { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import type { ProductDef } from '../content/showroom';
import { labelTexture } from './textures';

/** 플레이스홀더 제품 모델. 원점 = 제품 바닥 중앙. 높이 약 0.3m. */
export function ProductModel({ def }: { def: ProductDef }) {
  const label = useMemo(() => labelTexture('#fbf7ef', def.accent, def.label), [def]);
  const gold = useMemo(
    () => new THREE.MeshStandardMaterial({ color: def.accent, metalness: 0.9, roughness: 0.32 }),
    [def.accent],
  );

  if (def.kind === 'box') {
    return (
      <group>
        <RoundedBox args={[0.2, 0.28, 0.08]} radius={0.008} smoothness={2} position={[0, 0.14, 0]}>
          <meshStandardMaterial color={def.color} roughness={0.55} />
        </RoundedBox>
        {/* 금박 띠 */}
        <mesh position={[0, 0.2, 0]} material={gold}>
          <boxGeometry args={[0.202, 0.012, 0.082]} />
        </mesh>
        {/* 앞면 라벨 */}
        <mesh position={[0, 0.12, 0.041]}>
          <planeGeometry args={[0.16, 0.08]} />
          <meshStandardMaterial map={label} roughness={0.5} />
        </mesh>
      </group>
    );
  }

  if (def.kind === 'jar') {
    return (
      <group>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.18, 48]} />
          <meshStandardMaterial color={def.color} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.0755, 0.0755, 0.09, 48, 1, true]} />
          <meshStandardMaterial map={label} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.2, 0]} material={gold}>
          <cylinderGeometry args={[0.079, 0.079, 0.045, 48]} />
        </mesh>
      </group>
    );
  }

  return <Bottle def={def} label={label} gold={gold} />;
}

function Bottle({ def, label, gold }: { def: ProductDef; label: THREE.Texture; gold: THREE.Material }) {
  const geo = useMemo(() => {
    // 병 단면 (반지름, 높이)
    const pts: [number, number][] = [
      [0, 0], [0.05, 0], [0.056, 0.006], [0.056, 0.18], [0.05, 0.215],
      [0.024, 0.245], [0.018, 0.26], [0.018, 0.3], [0, 0.3],
    ];
    return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 48);
  }, []);
  return (
    <group>
      <mesh geometry={geo}>
        <meshStandardMaterial color={def.color} roughness={0.08} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.0565, 0.0565, 0.09, 48, 1, true]} />
        <meshStandardMaterial map={label} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.305, 0]} material={gold}>
        <cylinderGeometry args={[0.021, 0.021, 0.05, 32]} />
      </mesh>
    </group>
  );
}
