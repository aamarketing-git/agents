import { getItem } from './storage';

// 기기 성능을 대략 추정해 저사양 모드를 제안한다.
export function looksLowEnd(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 8;
  const mem = nav.deviceMemory ?? 8;
  return cores <= 4 || mem <= 4;
}

/** 사용자가 직접 고른 값이 있으면 그 값, 없으면 null */
export function savedLowMode(): boolean | null {
  const v = getItem('wake.low');
  return v === null ? null : v === '1';
}
