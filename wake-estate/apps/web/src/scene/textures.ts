import * as THREE from 'three';

function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// 결정적 의사난수 (매번 같은 무늬)
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** 흰 대리석 + 회색·금색 결 */
export function marbleTexture(size = 1024) {
  const r = rng(7);
  const tex = canvasTexture(size, size, (ctx) => {
    ctx.fillStyle = '#ece6dc';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 26; i++) {
      const gold = i % 7 === 0;
      ctx.strokeStyle = gold ? 'rgba(176,141,74,0.35)' : `rgba(120,110,105,${0.06 + r() * 0.16})`;
      ctx.lineWidth = gold ? 1.4 : 0.6 + r() * 2.2;
      ctx.beginPath();
      let x = r() * size;
      let y = -20;
      ctx.moveTo(x, y);
      while (y < size + 20) {
        x += (r() - 0.5) * 60;
        y += 20 + r() * 40;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // 타일 줄눈
    ctx.strokeStyle = 'rgba(90,70,50,0.18)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, size, size);
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** 제품 라벨: 아이보리 바탕 + 금색 테두리 + WAKE 로고 */
export function labelTexture(bg: string, accent: string, text: string) {
  return canvasTexture(512, 256, (ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, 484, 228);
    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    ctx.font = '700 78px Georgia, "Times New Roman", serif';
    ctx.fillText('WAKE', 256, 128);
    ctx.font = '400 30px Georgia, serif';
    ctx.fillText(text, 256, 188);
  });
}

/** 뒷벽 대형 로고 패널 */
export function logoTexture() {
  return canvasTexture(1024, 512, (ctx) => {
    ctx.clearRect(0, 0, 1024, 512);
    ctx.fillStyle = '#d9b874';
    ctx.textAlign = 'center';
    ctx.font = '700 190px Georgia, "Times New Roman", serif';
    ctx.fillText('WAKE', 512, 280);
    ctx.font = '400 46px Georgia, serif';
    ctx.fillText('VIRTUAL  ESTATE', 512, 370);
    ctx.fillRect(312, 410, 400, 3);
  });
}
