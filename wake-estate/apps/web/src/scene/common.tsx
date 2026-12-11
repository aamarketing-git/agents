import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { AgentPlacement } from '../content/zones';
import type { HotspotDef } from '../content/showroom';
import { Hotspot } from './Hotspot';
import { panelTexture, type PanelStyle } from './textures';

/** 벽 안내 패널 */
export function Panel({
  title,
  body,
  style,
  position,
  rotY = 0,
  width = 2.4,
  aspect = 1.6,
  glow = false,
}: {
  title: string;
  body: string;
  style: PanelStyle;
  position: [number, number, number];
  rotY?: number;
  width?: number;
  aspect?: number;
  glow?: boolean;
}) {
  const tex = useMemo(() => panelTexture(title, body, style, aspect), [title, body, style, aspect]);
  return (
    <mesh position={position} rotation-y={rotY}>
      <planeGeometry args={[width, width / aspect]} />
      {glow ? <meshBasicMaterial map={tex} toneMapped={false} /> : <meshStandardMaterial map={tex} roughness={0.7} />}
    </mesh>
  );
}

/** AI 직원 아바타: 단정한 실루엣 + 금색 후광 + 이름표. 누르면 대화창. */
export function Avatar({
  def,
  name,
  role,
  onOpen,
}: {
  def: AgentPlacement;
  name: string;
  role: string;
  onOpen: () => void;
}) {
  const body = useRef<THREE.Group>(null);
  const halo = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  const phase = useMemo(() => Math.random() * 6, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    if (body.current) body.current.position.y = Math.sin(t * 1.6) * 0.015;
    if (halo.current) halo.current.rotation.z = t * 0.6;
  });
  const handlers = {
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onOpen();
    },
    onPointerOver: () => {
      setHover(true);
      document.body.style.cursor = 'pointer';
    },
    onPointerOut: () => {
      setHover(false);
      document.body.style.cursor = '';
    },
  };
  return (
    <group position={def.position} rotation-y={def.rotY}>
      <group ref={body} {...handlers}>
        {/* 몸: 정장 느낌의 캡슐 + 금색 라펠 핀 */}
        <mesh position={[0, 0.95, 0]}>
          <capsuleGeometry args={[0.24, 0.9, 6, 20]} />
          <meshStandardMaterial color={def.color} roughness={0.55} emissive={def.color} emissiveIntensity={hover ? 0.35 : 0.08} />
        </mesh>
        <mesh position={[0.1, 1.3, 0.22]}>
          <sphereGeometry args={[0.03, 12, 12]} />
          <meshStandardMaterial color="#d9b874" metalness={0.9} roughness={0.3} />
        </mesh>
        {/* 머리 */}
        <mesh position={[0, 1.72, 0]}>
          <sphereGeometry args={[0.17, 28, 20]} />
          <meshStandardMaterial color="#f1e6d6" roughness={0.45} />
        </mesh>
        {/* 후광 */}
        <mesh ref={halo} position={[0, 2.05, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.2, 0.012, 8, 48, Math.PI * 1.7]} />
          <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
        </mesh>
        {/* 누르기 쉬운 투명 영역 */}
        <mesh position={[0, 1.1, 0]} visible={false}>
          <boxGeometry args={[0.8, 2.3, 0.8]} />
        </mesh>
      </group>
      {/* 바닥 빛 */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.55, 32]} />
        <meshBasicMaterial color={hover ? '#fff0c8' : '#e8c77f'} transparent opacity={0.28} depthWrite={false} toneMapped={false} />
      </mesh>
      <Html position={[0, 2.35, 0]} center distanceFactor={7} zIndexRange={[5, 0]}>
        <button className="nametag" onClick={onOpen}>
          <b>{name}</b>
          <span>{role}</span>
        </button>
      </Html>
    </group>
  );
}

export function Hotspots({ list, active, onSelect }: { list: HotspotDef[]; active: string; onSelect: (h: HotspotDef) => void }) {
  return (
    <>
      {list.map((h) => (
        <Hotspot key={h.id} def={h} active={h.id === active} onSelect={onSelect} />
      ))}
    </>
  );
}

/** 단색 방: 바닥·벽·천장 */
export function Box({ W, D, H, floor, wall, ceiling }: { W: number; D: number; H: number; floor: THREE.Material; wall: THREE.Material; ceiling: string }) {
  const walls: [number, number, number, number, number][] = [
    [0, H / 2, -D / 2, 0, W],
    [0, H / 2, D / 2, Math.PI, W],
    [-W / 2, H / 2, 0, Math.PI / 2, D],
    [W / 2, H / 2, 0, -Math.PI / 2, D],
  ];
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={floor}>
        <planeGeometry args={[W, D]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, H, 0]}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color={ceiling} roughness={0.9} />
      </mesh>
      {walls.map(([x, y, z, r, len], i) => (
        <mesh key={i} position={[x, y, z]} rotation-y={r} material={wall}>
          <planeGeometry args={[len, H]} />
        </mesh>
      ))}
    </group>
  );
}

export function useStd(color: string, roughness = 0.6, metalness = 0) {
  return useMemo(() => new THREE.MeshStandardMaterial({ color, roughness, metalness }), [color, roughness, metalness]);
}
