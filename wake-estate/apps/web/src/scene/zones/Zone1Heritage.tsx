import { useMemo } from 'react';
import * as THREE from 'three';
import { useTranslation } from 'react-i18next';
import { ZONE_DEFS } from '../../content/zones';
import { useApp } from '../../state';
import { Hotspots, Panel, useStd } from '../common';
import { PANEL_WINE } from '../textures';

const LEN = 20, R = 3.4;

/** 헤리티지: 아치형 와인 셀러 터널, 오크통, 이야기 패널 */
export function Zone1Heritage() {
  const { t } = useTranslation();
  const { hotspot, goTo, low } = useApp();
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8a6c55', roughness: 0.95, side: THREE.DoubleSide }), []);
  const oak = useStd('#6b4527', 0.7);
  const iron = useStd('#2b2522', 0.4, 0.6);
  const barrelGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 12; i++) {
      const y = (i / 12) * 1.0 - 0.5;
      pts.push(new THREE.Vector2(0.42 + 0.07 * Math.cos(y * Math.PI), y));
    }
    return new THREE.LatheGeometry(pts, 28);
  }, []);
  const zone = ZONE_DEFS.heritage;
  const stories = ['s1', 's2', 's3', 's4'] as const;
  const barrels: [number, number, number][] = [];
  for (let z = 6; z >= -6; z -= 1.15) {
    for (const side of [-1, 1]) {
      barrels.push([side * 2.35, 0.5, z]);
      if (!low && Math.abs(z) > 1) barrels.push([side * 2.35, 1.42, z]);
    }
  }

  return (
    <>
      <color attach="background" args={['#0d0705']} />
      <fog attach="fog" args={['#0d0705', 8, 24]} />
      <hemisphereLight args={['#ffd2a0', '#1a0d08', 0.55]} />
      {[6, 0, -6].map((z) => (
        <group key={z}>
          <pointLight position={[0, 2.9, z]} intensity={low ? 10 : 16} distance={9} color="#ffb870" />
          <mesh position={[0, 3.25, z]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* 아치 천장 + 바닥 */}
      <mesh rotation-x={Math.PI / 2} material={stone}>
        <cylinderGeometry args={[R, R, LEN, 40, 1, true, Math.PI / 2, Math.PI]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[R * 2, LEN]} />
        <meshStandardMaterial color="#3a2a20" roughness={0.9} />
      </mesh>
      {/* 끝벽 */}
      <mesh position={[0, 0, -LEN / 2]} material={stone}>
        <circleGeometry args={[R, 40, 0, Math.PI]} />
      </mesh>
      {/* 아치 갈빗대 */}
      {[-8, -4, 0, 4, 8].map((z) => (
        <mesh key={z} position={[0, 0, z]} material={iron}>
          <torusGeometry args={[R - 0.04, 0.05, 8, 40, Math.PI]} />
        </mesh>
      ))}

      {barrels.map((p, i) => (
        <group key={i} position={p} rotation-z={Math.PI / 2}>
          <mesh geometry={barrelGeo} material={oak} />
          {[-0.3, 0.3].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={iron}>
              <torusGeometry args={[0.47, 0.015, 6, 28]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 이야기 패널: 좌우 교차 */}
      {stories.map((s, i) => (
        <Panel
          key={s}
          title={t(`scene.heritage.${s}t`)}
          body={t(`scene.heritage.${s}b`)}
          style={PANEL_WINE}
          position={[i % 2 ? 1.9 : -1.9, 2.25, 3.5 - i * 3.6]}
          rotY={i % 2 ? -Math.PI / 2 + 0.35 : Math.PI / 2 - 0.35}
          width={1.7}
          aspect={1.4}
          glow
        />
      ))}
      <Panel title={t('scene.heritage.endT')} body={t('scene.heritage.endB')} style={PANEL_WINE} position={[0, 1.8, -LEN / 2 + 0.05]} width={3} aspect={1.8} glow />

      <Hotspots list={zone.hotspots} active={hotspot.id} onSelect={goTo} />
    </>
  );
}
