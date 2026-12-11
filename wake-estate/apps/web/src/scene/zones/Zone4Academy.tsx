import { useTranslation } from 'react-i18next';
import { ZONE_DEFS } from '../../content/zones';
import { useApp } from '../../state';
import { Avatar, Box, Hotspots, Panel, useStd } from '../common';
import { PANEL_WINE } from '../textures';

const W = 12, D = 16, H = 4.6;

/** 비즈니스 아카데미: 교실(폐교 재해석), 강의 화면, 명예의 전당, 스폰서 코치 */
export function Zone4Academy() {
  const { t } = useTranslation();
  const { hotspot, goTo, openAgent, low } = useApp();
  const floor = useStd('#9b6a43', 0.6);
  const wall = useStd('#efe6d6', 0.9);
  const wood = useStd('#7a5033', 0.55);
  const brass = useStd('#b8914a', 0.3, 1);
  const zone = ZONE_DEFS.academy;
  const desks: [number, number][] = [];
  for (const z of [-3, -1, 1, 3]) for (const x of [-3, 0, 3]) desks.push([x, z]);

  return (
    <>
      <color attach="background" args={['#efe6d6']} />
      <hemisphereLight args={['#fff4e2', '#7a5033', 1.2]} />
      <directionalLight position={[-5, 6, 2]} intensity={1.4} color="#fff0d8" />
      {!low && <pointLight position={[0, 3.6, -6]} intensity={14} distance={9} color="#ffd8a8" />}

      <Box W={W} D={D} H={H} floor={floor} wall={wall} ceiling="#f6f0e6" />
      {/* 징두리 판벽 */}
      {[[-W / 2 + 0.02, 0, Math.PI / 2, D], [W / 2 - 0.02, 0, -Math.PI / 2, D]].map(([x, z, r, len]) => (
        <mesh key={x} position={[x, 0.6, z]} rotation-y={r} material={wood}>
          <planeGeometry args={[len, 1.2]} />
        </mesh>
      ))}

      {/* 강의 화면 */}
      <Panel title={t('scene.academy.screenT')} body={t('scene.academy.screenB')} style={PANEL_WINE} position={[0, 2.4, -D / 2 + 0.04]} width={5.6} aspect={1.9} glow />
      <mesh position={[0, 2.4, -D / 2 + 0.02]} material={brass}>
        <planeGeometry args={[5.8, 5.8 / 1.9 + 0.2]} />
      </mesh>

      {/* 책상 12개 */}
      {desks.map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.74, 0]} material={wood}>
            <boxGeometry args={[1.5, 0.05, 0.6]} />
          </mesh>
          {[-0.68, 0.68].map((dx) => (
            <mesh key={dx} position={[dx, 0.37, 0]} material={brass}>
              <boxGeometry args={[0.04, 0.74, 0.5]} />
            </mesh>
          ))}
          <mesh position={[0, 0.45, 0.55]}>
            <boxGeometry args={[0.5, 0.05, 0.45]} />
            <meshStandardMaterial color="#5a1426" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* 명예의 전당: 뒷벽 금색 명판 */}
      <Panel title={t('scene.academy.hallT')} body={t('scene.academy.hallB')} style={PANEL_WINE} position={[0, 3.3, D / 2 - 0.04]} rotY={Math.PI} width={3.6} aspect={3} glow />
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[-3.3 + (i % 4) * 2.2, 2.1 - Math.floor(i / 4) * 0.8, D / 2 - 0.05]} rotation-y={Math.PI} material={brass}>
          <boxGeometry args={[1.6, 0.5, 0.04]} />
        </mesh>
      ))}

      {zone.agents.map((a) => (
        <Avatar key={a.id} def={a} name={t(`agents.${a.id}.name`)} role={t(`agents.${a.id}.role`)} onOpen={() => openAgent(a.id)} />
      ))}
      <Hotspots list={zone.hotspots} active={hotspot.id} onSelect={goTo} />
    </>
  );
}
