// localStorage가 막힌 환경(샌드박스 iframe, 사파리 개인정보 모드 등)에서도 앱이 멈추지 않도록 감싼다.
export function getItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function setItem(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* 저장 못 해도 동작에는 지장 없음 */
  }
}
