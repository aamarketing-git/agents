import { useMemo } from 'react';
import * as THREE from 'three';
import { Environment, Lightformer } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { ZONE_DEFS } from '../../content/zones';
import { useApp } from '../../state';
import { Avatar, Box, Hotspots, Panel, useStd } from '../common';
import { PANEL_WINE, marbleTexture, medallionTexture } from '../textures';

const W = 14, D = 14, H = 6;

/** 입구 · 웰컴 홀: 대형 로비, 바닥 메달리온, 안내 데스크, 도슨트 */
export function Zone0Welcome() {
  const { t } = useTranslation();
  const { hotspot, goTo, openAgent, low } = useApp();
  const marble = useMemo(() => {
    const m = marbleTexture(low ? 512 : 1024);
    m.repeat.set(4, 4);
    return m;
  }, [low]);
  const medal = useMemo(() => medallionTexture(), []);
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: marble, roughness: 0.18 }), [marble]);
  const wall = useStd('#4a0f1f', 0.9);
  const brass = useStd('#b8914a', 0.3, 1);
  const zone = ZONE_DEFS.welcome;

  return (
    <>
      <color attach="background" args={['#120508']} />
      <Environment resolution={low ? 32 : 96} frames={1}>
        <Lightformer intensity={2} color="#ffc78f" position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
        <Lightformer intensity={1} color="#ffffff" position={[0, 2, 7]} rotation-y={Math.PI} scale={[10, 3, 1]} />
      </Environment>
      <hemisphereLight args={['#ffe2c0', '#2a0a12', low ? 1.1 : 0.7]} />
      <pointLight position={[0, 4.5, 0]} intensity={30} distance={14} color="#ffc78f" />
      {!low && <pointLight position={[4, 3.5, -3]} intensity={12} distance={8} color="#ffc78f" />}

      <Box W={W} D={D} H={H} floor={floor} wall={wall} ceiling="#2a1216" />

      {/* 바닥 메달리온 */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, 0]}>
        <circleGeometry args={[2.2, 64]} />
        <meshStandardMaterial map={medal} roughness={0.25} />
      </mesh>

      {/* 황동 기둥 4개 */}
      {[[-4.5, -4.5], [4.5, -4.5], [-4.5, 4.5], [4.5, 4.5]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, H / 2, z]} material={brass}>
          <cylinderGeometry args={[0.18, 0.22, H, 24]} />
        </mesh>
      ))}

      {/* 샹들리에 */}
      {[1.6, 1.1].map((r, i) => (
        <mesh key={r} position={[0, H - 1.2 - i * 0.35, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[r, 0.03, 12, 96]} />
          <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
        </mesh>
      ))}

      {/* 뒷벽 환영 패널 + 언어 안내 */}
      <Panel title={t('scene.welcome.title')} body={t('scene.welcome.body')} style={PANEL_WINE} position={[0, 3.2, -D / 2 + 0.03]} width={5.4} aspect={2} glow />
      <Panel title={t('scene.welcome.langTitle')} body="한국어 · English · 繁體中文 · 日本語" style={PANEL_WINE} position={[-W / 2 + 0.03, 2.6, -1.5]} rotY={Math.PI / 2} width={3} aspect={2.6} />
      <Panel title={t('scene.welcome.mapTitle')} body={t('scene.welcome.mapBody')} style={PANEL_WINE} position={[W / 2 - 0.03, 2.8, 2]} rotY={-Math.PI / 2} width={3.2} aspect={1.4} />

      {/* 안내 데스크 */}
      <group position={[4.4, 0, -3.2]} rotation-y={-0.35}>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[2.4, 1.1, 0.7]} />
          <meshStandardMaterial color="#1f1416" roughness={0.25} />
        </mesh>
        <mesh position={[0, 1.12, 0]} material={brass}>
          <boxGeometry args={[2.5, 0.05, 0.8]} />
        </mesh>
      </group>

      {zone.agents.map((a) => (
        <Avatar key={a.id} def={a} name={t(`agents.${a.id}.name`)} role={t(`agents.${a.id}.role`)} onOpen={() => openAgent(a.id)} />
      ))}
      <Hotspots list={zone.hotspots} active={hotspot.id} onSelect={goTo} />
    </>
  );
}
