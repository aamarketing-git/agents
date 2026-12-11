import { useMemo } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { ZONE_DEFS } from '../../content/zones';
import { useApp } from '../../state';
import { Avatar, Box, Hotspots, Panel, useStd } from '../common';
import { PANEL_IVORY, vineyardTexture } from '../textures';

const W = 14, D = 12, H = 5;

/** 클린 루틴 스튜디오: 밝은 공간, 포도밭 창, 5개 루틴 스테이션, 온보딩 비서 */
export function Zone3Clean() {
  const { t } = useTranslation();
  const { hotspot, goTo, openAgent, low } = useApp();
  const view = useMemo(() => vineyardTexture(), []);
  const floor = useStd('#c9a27a', 0.55);
  const wall = useStd('#f2ece2', 0.9);
  const brass = useStd('#b8914a', 0.3, 1);
  const glass = useStd('#cfe6ef', 0.05, 0.1);
  const zone = ZONE_DEFS.clean;
  const stations = [1, 2, 3, 4, 5];

  return (
    <>
      <color attach="background" args={['#f2ece2']} />
      <Environment resolution={low ? 32 : 64} frames={1}>
        <Lightformer intensity={3} color="#fff4e0" position={[0, 2, -6]} scale={[12, 4, 1]} />
        <Lightformer intensity={1.2} color="#ffffff" position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
      </Environment>
      <hemisphereLight args={['#fff6e8', '#c9a27a', 1.3]} />
      <directionalLight position={[0, 5, -8]} intensity={1.6} color="#fff1d6" />

      <Box W={W} D={D} H={H} floor={floor} wall={wall} ceiling="#f7f3ec" />

      {/* 큰 창: 포도밭 풍경 */}
      <mesh position={[0, 2.5, -D / 2 + 0.02]}>
        <planeGeometry args={[10, 3.6]} />
        <meshBasicMaterial map={view} toneMapped={false} />
      </mesh>
      {[-5, -2.5, 0, 2.5, 5].map((x) => (
        <mesh key={x} position={[x, 2.5, -D / 2 + 0.05]} material={brass}>
          <boxGeometry args={[0.06, 3.6, 0.05]} />
        </mesh>
      ))}

      <Panel title={t('scene.clean.title')} body={t('scene.clean.body')} style={PANEL_IVORY} position={[-W / 2 + 0.03, 2.6, 0]} rotY={Math.PI / 2} width={3.4} aspect={1.5} />

      {/* 루틴 스테이션 5개: 낮은 원형 테이블 + 소품 + 번호 패널 */}
      {stations.map((n, i) => {
        const x = -4 + i * 2;
        const z = -2.6 + Math.abs(i - 2) * 0.35;
        return (
          <group key={n} position={[x, 0, z]}>
            <mesh position={[0, 0.38, 0]}>
              <cylinderGeometry args={[0.55, 0.5, 0.76, 32]} />
              <meshStandardMaterial color="#fbf7ef" roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.775, 0]} material={brass}>
              <cylinderGeometry args={[0.57, 0.57, 0.03, 32]} />
            </mesh>
            {n === 1 && (
              <mesh position={[0, 0.9, 0]} material={glass}>
                <cylinderGeometry args={[0.07, 0.06, 0.22, 20]} />
              </mesh>
            )}
            {n === 2 && (
              <mesh position={[0, 0.81, 0]} rotation-y={0.3}>
                <boxGeometry args={[0.32, 0.03, 0.42]} />
                <meshStandardMaterial color="#5a1426" roughness={0.6} />
              </mesh>
            )}
            {n === 3 && (
              <mesh position={[0, 0.86, 0]} rotation-z={Math.PI / 2}>
                <torusGeometry args={[0.12, 0.03, 10, 30]} />
                <meshStandardMaterial color="#6f8f4e" roughness={0.5} />
              </mesh>
            )}
            {n === 4 && (
              <mesh position={[0, 0.88, 0]}>
                <sphereGeometry args={[0.1, 20, 16]} />
                <meshStandardMaterial color="#e8d9b5" emissive="#ffe0a8" emissiveIntensity={0.6} />
              </mesh>
            )}
            {n === 5 && (
              <group position={[0, 0.85, 0]}>
                {[-0.1, 0.1].map((dx) => (
                  <mesh key={dx} position={[dx, 0, 0]}>
                    <sphereGeometry args={[0.06, 16, 12]} />
                    <meshStandardMaterial color="#b07a3a" roughness={0.5} />
                  </mesh>
                ))}
              </group>
            )}
            <Panel title={`${n}`} body={t(`scene.clean.s${n}`)} style={PANEL_IVORY} position={[0, 1.55, 0]} width={1.3} aspect={1.6} />
          </group>
        );
      })}

      {zone.agents.map((a) => (
        <Avatar key={a.id} def={a} name={t(`agents.${a.id}.name`)} role={t(`agents.${a.id}.role`)} onOpen={() => openAgent(a.id)} />
      ))}
      <Hotspots list={zone.hotspots} active={hotspot.id} onSelect={goTo} />
    </>
  );
}
