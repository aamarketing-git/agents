# WAKE Virtual Estate

와인코리아 공간을 웹 3D로 옮긴 WAKE 가상 본사. 기획서는 [docs/SPEC.md](docs/SPEC.md), 작업 규칙은 [CLAUDE.md](CLAUDE.md).

## 지금 되는 것 (M0 + M1)
- 쇼룸 존: 대리석 바닥·와인색 벨벳 벽·황동 몰딩·우물천장, 3200K 스포트 조명, 진열대 5개
- 플레이스홀더 제품 5종(박스·병·자): 코드로 생성, 실제 GLB가 오면 교체
- 바닥 핫스팟 5곳을 누르면 카메라가 부드럽게 이동하고, 도착하면 드래그로 둘러보기
- 제품을 누르면 뷰어: 드래그 회전·두 손가락 확대, 설명 패널, "AI에게 물어보기"·"구매하기" 버튼(M3·쇼핑몰 주소 확보 후 연결)
- 하단 큰 존 버튼 5개 (쇼룸 외 4개 존은 "준비 중" 화면)
- 한국어·English·繁體中文·日本語 전환, 저사양 기기 감지 후 "가벼운 화면" 제안
- 외부 파일 다운로드 없음: 첫 화면 JS 약 350KB(gzip)

## 내 PC(Windows)에서 실행 — PowerShell
```powershell
cd wake-estate
npm install
npm run dev
```
화면에 나오는 `Network:` 주소(예: `http://192.168.0.10:5173`)를 같은 와이파이의 휴대폰에서 열면 바로 확인할 수 있습니다.

## Vercel 프리뷰 링크 만들기 (처음 한 번)
1. vercel.com에서 GitHub로 로그인 → **Add New → Project** → `aamarketing-git/agents` 선택
2. **Root Directory**를 `wake-estate/apps/web`으로 지정 (설치·빌드 명령은 `vercel.json`에 들어 있음)
3. Deploy. 이후 이 브랜치에 push할 때마다 프리뷰 URL이 자동으로 생깁니다.
4. 구매 버튼을 연결하려면 Vercel 환경 변수에 `VITE_SHOP_URL`(웨이크 쇼핑몰 주소)을 넣습니다.

## 폴더
```
apps/web/src/
  content/showroom.ts      제품·핫스팟 배치 (M2에서 content/zones.json으로 이동)
  scene/zones/             존별 3D 장면 (Zone2Showroom, ZoneComingSoon)
  scene/CameraRig.tsx      핫스팟 이동 + 둘러보기
  scene/ProductModel.tsx   플레이스홀더 제품 모델
  scene/ProductViewer.tsx  제품 뷰어
  ui/Overlay.tsx           상단바·존 버튼·안내·토스트
  i18n/locales/*.json      4개 언어 문구
```
