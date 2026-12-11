import { useEffect, useRef, type ComponentRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { HotspotDef } from '../content/showroom';

/**
 * Matterport식 이동: 핫스팟을 누르면 카메라가 부드럽게 날아가고,
 * 도착하면 그 자리에서 드래그로 둘러보기(look-around)만 허용한다.
 */
export function CameraRig({ hotspot }: { hotspot: HotspotDef }) {
  const { camera } = useThree();
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const goalPos = useRef(new THREE.Vector3(...hotspot.position));
  const goalLook = useRef(new THREE.Vector3(...hotspot.lookAt));
  const look = useRef(new THREE.Vector3(...hotspot.lookAt));
  const moving = useRef(true);
  const first = useRef(true);

  useEffect(() => {
    goalPos.current.set(...hotspot.position);
    goalLook.current.set(...hotspot.lookAt);
    if (first.current) {
      // 첫 진입: 입구 조금 뒤에서 미끄러지듯 들어온다
      camera.position.set(hotspot.position[0], hotspot.position[1] + 0.4, hotspot.position[2] + 3);
      look.current.copy(goalLook.current);
      first.current = false;
    } else {
      // 지금 보고 있는 방향의 한 점에서 출발
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      look.current.copy(camera.position).addScaledVector(dir, goalPos.current.distanceTo(goalLook.current));
    }
    moving.current = true;
    if (controls.current) controls.current.enabled = false;
  }, [hotspot, camera]);

  useFrame((_, dt) => {
    if (!moving.current) return;
    const k = 1 - Math.exp(-3.2 * Math.min(dt, 0.05));
    camera.position.lerp(goalPos.current, k);
    look.current.lerp(goalLook.current, k);
    camera.lookAt(look.current);
    if (camera.position.distanceTo(goalPos.current) < 0.01 && look.current.distanceTo(goalLook.current) < 0.02) {
      camera.position.copy(goalPos.current);
      moving.current = false;
      const c = controls.current;
      if (c) {
        // 카메라 바로 앞을 중심으로 돌리면 "고개 돌리기"가 된다
        const dir = goalLook.current.clone().sub(goalPos.current).normalize();
        c.target.copy(goalPos.current).addScaledVector(dir, 0.01);
        c.update();
        c.enabled = true;
      }
    }
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enabled={false}
      enablePan={false}
      enableZoom={false}
      rotateSpeed={-0.35}
      enableDamping
      dampingFactor={0.12}
      minPolarAngle={Math.PI * 0.32}
      maxPolarAngle={Math.PI * 0.62}
    />
  );
}
