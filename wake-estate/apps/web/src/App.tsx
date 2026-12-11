import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useTranslation } from 'react-i18next';
import * as THREE from 'three';
import { useApp, type ZoneId } from './state';
import { CameraRig } from './scene/CameraRig';
import { Zone0Welcome } from './scene/zones/Zone0Welcome';
import { Zone1Heritage } from './scene/zones/Zone1Heritage';
import { Zone2Showroom } from './scene/zones/Zone2Showroom';
import { Zone3Clean } from './scene/zones/Zone3Clean';
import { Zone4Academy } from './scene/zones/Zone4Academy';
import { ProductViewer } from './scene/ProductViewer';
import { LowModeSuggest, Toast, TopBar, WelcomeHint, ZoneBar } from './ui/Overlay';
import { ChatPanel } from './ui/ChatPanel';
import { SimPanel, TourCaption } from './ui/SimPanel';

const SCENES: Record<ZoneId, () => React.JSX.Element> = {
  welcome: Zone0Welcome,
  heritage: Zone1Heritage,
  showroom: Zone2Showroom,
  clean: Zone3Clean,
  academy: Zone4Academy,
};

export default function App({ suggestLow }: { suggestLow: boolean }) {
  const { zone, hotspot, low, product } = useApp();
  const { t } = useTranslation();
  const [ready, setReady] = useState(false);
  const [asking, setAsking] = useState(suggestLow);
  const Scene = SCENES[zone];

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
          <Scene key={zone} />
        </Suspense>
        {/* 존이 바뀌면 카메라를 새로 들여보낸다 */}
        <CameraRig key={zone} hotspot={hotspot} />
      </Canvas>

      {!ready && <div className="loading">{t('app.loading')}</div>}
      <TopBar />
      <SimPanel />
      <WelcomeHint />
      <TourCaption />
      <ZoneBar />
      <ChatPanel />
      <ProductViewer />
      {asking && <LowModeSuggest onAnswer={() => setAsking(false)} />}
      <Toast />
    </div>
  );
}
