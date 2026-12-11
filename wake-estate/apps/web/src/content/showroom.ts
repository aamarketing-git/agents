// M1: 쇼룸 배치 데이터. M2에서 content/zones.json으로 옮긴다.
export type Vec3 = [number, number, number];

export type ProductKind = 'box' | 'bottle' | 'jar';

export interface ProductDef {
  id: 'p1' | 'p2' | 'p3' | 'p4' | 'p5';
  kind: ProductKind;
  color: string;
  accent: string;
  label: string; // 라벨에 찍히는 짧은 표기 (번역 대상 아님)
  position: Vec3; // 진열대 위치 (바닥 기준)
}

export interface HotspotDef {
  id: string;
  position: Vec3; // 카메라 위치
  lookAt: Vec3;
}

export const PRODUCTS: ProductDef[] = [
  { id: 'p1', kind: 'box', color: '#f3ebdc', accent: '#b8914a', label: 'No.1', position: [0, 0, -2.2] },
  { id: 'p2', kind: 'bottle', color: '#5a2e0e', accent: '#c9a45c', label: 'No.2', position: [-3.9, 0, -1.4] },
  { id: 'p3', kind: 'jar', color: '#f7f4ee', accent: '#b8914a', label: 'No.3', position: [-3.9, 0, -5.2] },
  { id: 'p4', kind: 'box', color: '#6b1a2c', accent: '#d8b56c', label: 'No.4', position: [3.9, 0, -1.4] },
  { id: 'p5', kind: 'bottle', color: '#1f3b2a', accent: '#c9a45c', label: 'No.5', position: [3.9, 0, -5.2] },
];

export const HOTSPOTS: HotspotDef[] = [
  { id: 'entrance', position: [0, 1.6, 7], lookAt: [0, 1.2, -2] },
  { id: 'center', position: [0, 1.55, 1.4], lookAt: [0, 1.05, -2.2] },
  { id: 'left', position: [-1.5, 1.5, -2.6], lookAt: [-3.9, 1.05, -3.3] },
  { id: 'right', position: [1.5, 1.5, -2.6], lookAt: [3.9, 1.05, -3.3] },
  { id: 'back', position: [0, 1.6, -4.8], lookAt: [0, 2.1, -9] },
];

export const ROOM = { width: 12, depth: 18, height: 4.6 };
