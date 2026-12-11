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

export interface PanelStyle {
  bg: string;
  title: string;
  body: string;
  border: string;
}

export const PANEL_WINE: PanelStyle = { bg: '#2a0a14', title: '#e3c584', body: '#f3ead9', border: '#b8914a' };
export const PANEL_IVORY: PanelStyle = { bg: '#fbf7ef', title: '#5a1426', body: '#3b3236', border: '#b8914a' };

const SANS = '"Pretendard","Noto Sans KR","Noto Sans TC","Noto Sans JP","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif';

/** 글을 줄 단위로 감싸 그린다 (한·중·일은 글자 단위로도 끊는다) */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const ch of Array.from(para)) {
      const test = line + ch;
      if (ctx.measureText(test).width > maxW && line) {
        // 공백에서 끊을 수 있으면 단어 단위로
        const sp = line.lastIndexOf(' ');
        if (sp > line.length * 0.6) {
          out.push(line.slice(0, sp));
          line = line.slice(sp + 1) + ch;
        } else {
          out.push(line);
          line = ch;
        }
      } else line = test;
    }
    out.push(line);
  }
  return out;
}

/** 벽에 거는 안내 패널 (제목 + 본문). 비율 w:h 는 메시와 맞춘다. */
export function panelTexture(title: string, body: string, style: PanelStyle, aspect = 1.6) {
  const W = 1024;
  const H = Math.round(W / aspect);
  return canvasTexture(W, H, (ctx) => {
    ctx.fillStyle = style.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = style.border;
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, W - 36, H - 36);
    ctx.fillStyle = style.title;
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.round(H * 0.11)}px ${SANS}`;
    ctx.fillText(title, W / 2, H * 0.24);
    ctx.fillRect(W / 2 - 60, H * 0.3, 120, 3);
    ctx.fillStyle = style.body;
    const fs = Math.round(H * 0.065);
    ctx.font = `400 ${fs}px ${SANS}`;
    const lines = wrap(ctx, body, W - 140);
    lines.slice(0, 7).forEach((l, i) => ctx.fillText(l, W / 2, H * 0.42 + i * fs * 1.45));
  });
}

/** 바닥 메달리온: 원형 로고 */
export function medallionTexture() {
  return canvasTexture(1024, 1024, (ctx) => {
    ctx.fillStyle = '#efe7d8';
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.strokeStyle = '#b8914a';
    for (const [r, w] of [[500, 10], [470, 3], [330, 4]] as const) {
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.arc(512, 512, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#5a1426';
    ctx.textAlign = 'center';
    ctx.font = '700 170px Georgia, "Times New Roman", serif';
    ctx.fillText('WAKE', 512, 570);
    ctx.font = '400 44px Georgia, serif';
    ctx.fillText('VIRTUAL ESTATE', 512, 660);
  });
}

/** 창밖 풍경: 하늘 그라데이션 + 포도밭 줄 */
export function vineyardTexture() {
  return canvasTexture(1024, 512, (ctx) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 300);
    sky.addColorStop(0, '#9cc3e4');
    sky.addColorStop(1, '#f4e3c6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1024, 512);
    // 먼 산
    ctx.fillStyle = '#8fa98a';
    ctx.beginPath();
    ctx.moveTo(0, 290);
    for (let x = 0; x <= 1024; x += 32) ctx.lineTo(x, 250 + Math.sin(x / 90) * 26 + Math.sin(x / 37) * 8);
    ctx.lineTo(1024, 512);
    ctx.lineTo(0, 512);
    ctx.fill();
    // 포도밭 이랑 (원근)
    ctx.fillStyle = '#6f8f4e';
    ctx.fillRect(0, 300, 1024, 212);
    ctx.strokeStyle = '#4c6b33';
    for (let i = -20; i <= 20; i++) {
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(512 + i * 8, 300);
      ctx.lineTo(512 + i * 70, 512);
      ctx.stroke();
    }
  });
}
