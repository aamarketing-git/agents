import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useTranslation } from 'react-i18next';
import * as THREE from 'three';
import { useApp } from './state';
import { CameraRig } from './scene/CameraRig';
import { Zone2Showroom } from './scene/zones/Zone2Showroom';
import { ZoneComingSoon } from './scene/zones/ZoneComingSoon';
import { ProductViewer } from './scene/ProductViewer';
import { ComingSoonCard, LowModeSuggest, Toast, TopBar, WelcomeHint, ZoneBar } from './ui/Overlay';

export default function App({ suggestLow }: { suggestLow: boolean }) {
  const { zone, hotspot, low, product } = useApp();
  const { t } = useTranslation();
  const [ready, setReady] = useState(false);
  const [asking, setAsking] = useState(suggestLow);

  return (
    <div className="app">
      <Canvas
        key={low ? 'low' : 'high'}
        className="stage"
        dpr={low ? 1 : [1, 1.75]}
        // 제품 뷰어가 열려 있으면 뒤 장면은 멈춰서 GPU를 아낀다
        frameloop={product ? 'never' : 'always'}
        gl={{ antialias: !low, powerPreference: 'high-performance' }}
        camera={{ fov: 62, near: 0.05, far: 60 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          setReady(true);
        }}
      >
        <Suspense fallback={null}>
          {zone === 'showroom' ? <Zone2Showroom /> : <ZoneComingSoon />}
        </Suspense>
        <CameraRig hotspot={hotspot} />
      </Canvas>

      {!ready && <div className="loading">{t('app.loading')}</div>}
      <TopBar />
      <WelcomeHint />
      <ComingSoonCard />
      <ZoneBar />
      <ProductViewer />
      {asking && <LowModeSuggest onAnswer={() => setAsking(false)} />}
      <Toast />
    </div>
  );
}
