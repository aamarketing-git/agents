import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import { useApp } from '../state';
import { ProductModel } from './ProductModel';

const SHOP_URL = import.meta.env.VITE_SHOP_URL as string | undefined;

/** 제품을 누르면 열리는 전용 뷰어: 드래그 회전·확대 + 설명 패널 */
export function ProductViewer() {
  const { product, openProduct, openAgent, showToast, low } = useApp();
  const { t } = useTranslation();
  if (!product) return null;

  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={t(`products.${product.id}`)}>
      <div className="viewer-stage">
        <Canvas dpr={low ? 1 : [1, 2]} camera={{ position: [0, 0.2, 0.75], fov: 35 }} gl={{ antialias: !low }}>
          <color attach="background" args={['#1a0a0f']} />
          <Environment resolution={64} frames={1}>
            <Lightformer intensity={2.5} color="#ffc78f" position={[0, 3, 1]} scale={[4, 4, 1]} />
            <Lightformer intensity={1.2} color="#ffffff" position={[-3, 1, 2]} scale={[2, 4, 1]} />
            <Lightformer intensity={0.8} color="#ffffff" position={[3, 1, -2]} scale={[2, 4, 1]} />
            {/* 정면 반사용 (금박·유리가 검게 보이지 않도록) */}
            <Lightformer intensity={1.4} color="#ffe6c4" position={[0, 0.5, 4]} scale={[6, 3, 1]} />
          </Environment>
          <spotLight position={[0.6, 1.4, 1]} angle={0.5} penumbra={0.8} intensity={6} color="#ffc78f" />
          <ambientLight intensity={0.25} />
          <group position={[0, -0.15, 0]}>
            <ProductModel def={product} />
          </group>
          <OrbitControls
            target={[0, 0, 0]}
            enablePan={false}
            minDistance={0.35}
            maxDistance={1.3}
            autoRotate
            autoRotateSpeed={1.2}
            enableDamping
          />
        </Canvas>
        <p className="viewer-hint">{t('viewer.dragHint')}</p>
      </div>
      <div className="viewer-panel">
        <h2>{t(`products.${product.id}`)}</h2>
        <p>{t('products.placeholderDesc')}</p>
        <p className="viewer-note">{t('viewer.placeholderNote')}</p>
        <div className="viewer-actions">
          <button className="btn btn-gold" onClick={() => { openProduct(null); openAgent('docent'); }}>
            {t('viewer.askAi')}
          </button>
          {SHOP_URL ? (
            <a className="btn btn-line" href={SHOP_URL} target="_blank" rel="noopener noreferrer">
              {t('viewer.buy')}
            </a>
          ) : (
            <button className="btn btn-line" onClick={() => showToast(t('viewer.buyComing'))}>
              {t('viewer.buy')}
            </button>
          )}
        </div>
        <span className="ai-badge">{t('app.aiBadge')}</span>
      </div>
      <button className="viewer-close" onClick={() => openProduct(null)} aria-label={t('viewer.close')}>
        ✕
      </button>
    </div>
  );
}
