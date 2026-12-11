/** M2에서 실사 스플랫 존이 들어오기 전까지 쓰는 빈 공간 */
export function ZoneComingSoon() {
  return (
    <>
      <color attach="background" args={['#120508']} />
      <hemisphereLight args={['#ffe2c0', '#2a0a12', 0.6]} />
      <mesh rotation-x={-Math.PI / 2}>
        <circleGeometry args={[8, 48]} />
        <meshStandardMaterial color="#2b1016" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.4, -4]}>
        <torusGeometry args={[1.1, 0.035, 16, 96]} />
        <meshBasicMaterial color="#d9b874" toneMapped={false} />
      </mesh>
    </>
  );
}
