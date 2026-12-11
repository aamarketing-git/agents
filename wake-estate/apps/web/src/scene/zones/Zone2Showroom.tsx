import { useMemo } from 'react';
import * as THREE from 'three';
import { Environment, Lightformer } from '@react-three/drei';
import { HOTSPOTS, PRODUCTS, ROOM, type ProductDef } from '../../content/showroom';
import { useApp } from '../../state';
import { useTranslation } from 'react-i18next';
import { ZONE_DEFS } from '../../content/zones';
import { Avatar } from '../common';
import { Hotspot } from '../Hotspot';
import { ProductModel } from '../ProductModel';
import { logoTexture, marbleTexture } from '../textures';

const WARM_3200K = '#ffc78f';
const WINE = '#4a0f1f';
const BRASS = '#b8914a';

export function Zone2Showroom() {
  const { hotspot, goTo, openProduct, openAgent, low } = useApp();
  const { t } = useTranslation();
  const marble = useMemo(() => {
    const t = marbleTexture(low ? 512 : 1024);
    t.repeat.set(ROOM.width / 3, ROOM.depth / 3);
    return t;
  }, [low]);
  const logo = useMemo(() => logoTexture(), []);
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: BRASS, metalness: 1, roughness: 0.3 }), []);
  const velvet = useMemo(() => new THREE.MeshStandardMaterial({ color: WINE, roughness: 0.92 }), []);
  const { width: W, depth: D, height: H } = ROOM;

  return (
    <>
      <color attach="background" args={['#120508']} />
      <fog attach="fog" args={['#120508', 14, 30]} />

      {/* 반사용 환경광: 파일 다운로드 없이 장면 안에서 한 번만 굽는다 */}
      <Environment resolution={low ? 32 : 128} frames={1}>
        <Lightformer intensity={2.2} color={WARM_3200K} position={[0, 4, 0]} rotation-x={Math.PI / 2} scale={[8, 12, 1]} />
        <Lightformer intensity={0.8} color="#ffffff" position={[-5, 2, 0]} rotation-y={Math.PI / 2} scale={[12, 2, 1]} />
        <Lightformer intensity={0.8} color="#ffffff" position={[5, 2, 0]} rotation-y={-Math.PI / 2} scale={[12, 2, 1]} />
        <Lightformer intensity={0.5} color={WINE} position={[0, 1, -8]} scale={[10, 3, 1]} />
        <Lightformer intensity={1.0} color={WARM_3200K} position={[0, 2, 9]} rotation-y={Math.PI} scale={[10, 3, 1]} />
      </Environment>

      <hemisphereLight args={['#ffe2c0', '#2a0a12', low ? 0.9 : 0.45]} />

      {/* 바닥: 광택 대리석 */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow={false}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={marble} roughness={0.16} metalness={0.05} envMapIntensity={0.9} />
      </mesh>

      {/* 천장: 격자 우물천장 + 따뜻한 조명 패널 + 황동 샹들리에 링 */}
      <Ceiling W={W} D={D} H={H} brass={brass} />

      {/* 벽: 와인색 벨벳 + 황동 몰딩 */}
      <Walls W={W} D={D} H={H} velvet={velvet} brass={brass} />

      {/* 뒷벽 로고 */}
      <mesh position={[0, 2.4, -D / 2 + 0.05]}>
        <planeGeometry args={[4.2, 2.1]} />
        <meshBasicMaterial map={logo} transparent toneMapped={false} />
      </mesh>

      {/* 진열대 + 제품 */}
      {PRODUCTS.map((p) => (
        <Display key={p.id} def={p} brass={brass} low={low} hero={p.id === 'p1'} onOpen={openProduct} />
      ))}

      {/* 중앙 러너 카펫 */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 3.2]}>
        <planeGeometry args={[1.8, 8]} />
        <meshStandardMaterial color="#3d0b18" roughness={1} />
      </mesh>

      {ZONE_DEFS.showroom.agents.map((a) => (
        <Avatar key={a.id} def={a} name={t(`agents.${a.id}.name`)} role={t(`agents.${a.id}.role`)} onOpen={() => openAgent(a.id)} />
      ))}

      {HOTSPOTS.map((h) => (
        <Hotspot key={h.id} def={h} active={h.id === hotspot.id} onSelect={goTo} />
      ))}
    </>
  );
}

function Ceiling({ W, D, H, brass }: { W: number; D: number; H: number; brass: THREE.Material }) {
  const cols = 3;
  const rows = 5;
  const cw = W / cols;
  const cd = D / rows;
  return (
    <group>
      <mesh rotation-x={Math.PI / 2} position={[0, H, 0]}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color="#3a1a1f" roughness={0.7} />
      </mesh>
      {Array.from({ length: cols * rows }, (_, i) => {
        const cx = -W / 2 + cw * (i % cols) + cw / 2;
        const cz = -D / 2 + cd * Math.floor(i / cols) + cd / 2;
        return (
          <group key={i} position={[cx, H - 0.01, cz]}>
            <mesh rotation-x={Math.PI / 2}>
              <planeGeometry args={[cw * 0.62, cd * 0.62]} />
              <meshBasicMaterial color="#f6d6a6" toneMapped={false} transparent opacity={0.55} />
            </mesh>
            <mesh position={[0, -0.02, 0]} material={brass}>
              <boxGeometry args={[cw * 0.7, 0.03, 0.03]} />
            </mesh>
          </group>
        );
      })}
      {/* 히어로 진열대 위 샹들리에 링 */}
      <mesh position={[0, H - 0.9, -2.2]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.9, 0.025, 12, 96]} />
        <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
      </mesh>
      <mesh position={[0, H - 0.45, -2.2]} material={brass}>
        <cylinderGeometry args={[0.01, 0.01, 0.9, 8]} />
      </mesh>
    </group>
  );
}

function Walls({ W, D, H, velvet, brass }: { W: number; D: number; H: number; velvet: THREE.Material; brass: THREE.Material }) {
  const walls: { pos: [number, number, number]; rotY: number; len: number }[] = [
    { pos: [0, H / 2, -D / 2], rotY: 0, len: W },
    { pos: [0, H / 2, D / 2], rotY: Math.PI, len: W },
    { pos: [-W / 2, H / 2, 0], rotY: Math.PI / 2, len: D },
    { pos: [W / 2, H / 2, 0], rotY: -Math.PI / 2, len: D },
  ];
  return (
    <>
      {walls.map((w, i) => (
        <group key={i} position={w.pos} rotation-y={w.rotY}>
          <mesh material={velvet}>
            <planeGeometry args={[w.len, H]} />
          </mesh>
          {/* 걸레받이·몰딩 */}
          <mesh position={[0, -H / 2 + 0.06, 0.02]} material={brass}>
            <boxGeometry args={[w.len, 0.12, 0.03]} />
          </mesh>
          <mesh position={[0, H / 2 - 0.35, 0.02]} material={brass}>
            <boxGeometry args={[w.len, 0.04, 0.03]} />
          </mesh>
          {/* 세로 황동 패널선 */}
          {Array.from({ length: Math.floor(w.len / 3) - 1 }, (_, k) => (
            <mesh key={k} position={[-w.len / 2 + 3 * (k + 1), 0, 0.02]} material={brass}>
              <boxGeometry args={[0.03, H - 0.8, 0.02]} />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
}

function Display({
  def,
  brass,
  low,
  hero,
  onOpen,
}: {
  def: ProductDef;
  brass: THREE.Material;
  low: boolean;
  hero: boolean;
  onOpen: (p: ProductDef) => void;
}) {
  const [x, , z] = def.position;
  const top = hero ? 1.0 : 0.95;
  // 스포트라이트가 제품을 정확히 비추도록 같은 그룹 안에 target을 둔다
  const target = useMemo(() => new THREE.Object3D(), []);
  return (
    <group position={[x, 0, z]}>
      {/* 받침: 검은 대리석 기둥 + 황동 상판 */}
      <mesh position={[0, top / 2, 0]}>
        <cylinderGeometry args={[hero ? 0.42 : 0.3, hero ? 0.46 : 0.34, top, 40]} />
        <meshStandardMaterial color="#2e2023" roughness={0.22} metalness={0.15} />
      </mesh>
      <mesh position={[0, top + 0.015, 0]} material={brass}>
        <cylinderGeometry args={[hero ? 0.45 : 0.33, hero ? 0.45 : 0.33, 0.03, 40]} />
      </mesh>
      {/* 제품 (누르면 뷰어) */}
      <group
        position={[0, top + 0.03, 0]}
        scale={hero ? 1.9 : 1.6}
        onClick={(e) => {
          e.stopPropagation();
          onOpen(def);
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <ProductModel def={def} />
      </group>
      <primitive object={target} position={[0, top, 0]} />
      {/* 3200K 스포트 조명 (그림자 없음) */}
      {!low || hero ? (
        <spotLight
          position={[0, 3.9, 0.6]}
          angle={0.32}
          penumbra={0.75}
          intensity={hero ? 38 : 24}
          distance={6}
          decay={2}
          color={WARM_3200K}
          target={target}
        />
      ) : null}
      {/* 바닥에 떨어지는 빛 웅덩이 (가짜 조명, 저비용) */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.006, 0]}>
        <circleGeometry args={[hero ? 1.1 : 0.8, 40]} />
        <meshBasicMaterial color={WARM_3200K} transparent opacity={0.07} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}
