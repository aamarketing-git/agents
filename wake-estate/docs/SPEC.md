# WAKE Virtual Estate — Claude Code 개발 기획서

> 이 문서는 Claude Code에 그대로 넘겨 개발을 진행하기 위한 기획서입니다.
> 저장소 루트에 `docs/SPEC.md`로 넣고, 아래 **부록 A**의 내용을 `CLAUDE.md`로 저장한 뒤 단계별 프롬프트(8장)를 순서대로 실행합니다.
> 작성: AAM Studio · 2026-12
>
> 이 저장소에서는 `wake-estate/` 폴더가 프로젝트 루트입니다. 진행 현황은 맨 아래 "진행 현황"을 봅니다.

---

## 1. 프로젝트 한 줄 정의

영동 와인코리아 와이너리의 실제 공간을 웹 3D로 옮긴 **"WAKE 가상 본사"**를 만듭니다. 앱 설치 없이 링크로 들어오고, AI 직원 5명이 4개 국어로 안내하며, 사업자의 초대 링크를 따라 손님이 체험 → 질문 → 가입(웨이크 전산)까지 이어지게 합니다.

### 성공 기준 (MVP 12주)
- 일반 안드로이드 중급폰에서 첫 화면 5초 이내, 30fps 이상
- 초대 링크 → 방문 → 리드 → 가입 버튼 클릭까지 전 과정이 대시보드에 기록됨
- AI 도슨트가 승인 자료 밖의 내용이나 금칙 표현을 말하지 않음 (심의 테스트 100건 통과)
- 한국어·영어·번체·일본어 전환 가능

---

## 2. 도구별 역할 — 무엇을 어디에 쓰는가

| 도구 | 역할 | 실제 서비스에 들어가는가 |
|---|---|---|
| **Three.js (r180 이상)** + React Three Fiber | 웹 3D 런타임 전체. 공간, 쇼룸, 카메라 이동, 인터랙션 | ✅ 핵심 |
| **Spark 2.x** (`@sparkjsdev/spark`) | 영동 현장 실사 촬영본(가우시안 스플랫)을 Three.js 안에서 렌더링. 스트리밍 LOD 지원 | ✅ 실사 존 |
| **Blender** + Blender MCP | 제품 3D 모델(병·박스), 쇼룸 가구·조명·재질 제작, GLB로 내보내기 | ✅ 에셋 공급 |
| **Remotion** (+ `@remotion/three`) | 같은 3D 장면으로 영상 제작: 대표 시연 영상, 사업자별 개인화 초대 영상, 제품 쇼츠 | ⭕ 마케팅 영상 |
| **Google Genie 4** | 콘셉트 단계의 분위기 탐색·프리비즈 영상 (예: "명품 와인 셀러 쇼룸을 걷는 장면") | ❌ 참고용만 |
| Supabase | DB(리드·방문·대화·콘텐츠), 인증, Edge Functions, pgvector(RAG) | ✅ |
| Vercel + CDN(Cloudflare R2 등) | 웹 배포, 무거운 3D 파일 전 세계 캐시 | ✅ |
| Claude API (초기) → 로컬 LLM (2년차) | AI 직원 5명의 두뇌 | ✅ |

### Genie 4를 런타임에 쓰지 않는 이유
- 2026년 10월 연구 프리뷰로 공개되었고, 제한된 사용자만 대기 명단으로 접근할 수 있습니다.
- 화면을 실시간으로 "생성"하는 영상형 월드 모델이라 3D 메시·스플랫 파일로 내보내 Three.js에 넣을 수 없습니다.
- Google도 오래 진행하면 세부 묘사와 물체 일관성이 무너질 수 있다고 밝혔습니다. 실제 제품·회사를 보여 주는 쇼룸에는 맞지 않습니다.
- **쓰는 곳:** 기획 단계 무드 영상, 대표 미팅용 "이런 느낌" 콘셉트 영상. 접근 권한이 없으면 생략해도 개발에 영향 없습니다.

### 참고: AI로 3D 월드를 만들어 실제로 쓰려면
- World Labs의 **Marble**처럼 3D 월드를 생성해 가우시안 스플랫으로 내보내는 도구는 Spark로 바로 띄울 수 있습니다. 배경(하늘·숲길·포도밭 원경) 보강용으로 검토합니다. 상업 이용 조건은 사용 전 확인합니다.

---

## 3. 작업 환경 전제 (중요)

- 개발자는 **Windows** 사용, **Claude Code 웹(claude.ai/code) + GitHub 저장소** 방식으로 작업합니다.
- 웹 버전 Claude Code는 로컬 PC의 Blender를 직접 조작할 수 없습니다. 그래서 Blender 작업은 두 경로 중 하나로 합니다.
  1. **스크립트 방식 (기본):** Claude Code가 `tools/blender/*.py`(bpy 스크립트)를 작성 → Windows에서 `blender --background --python tools/blender/build_products.py` 실행 → 생성된 GLB를 커밋. 또는 GitHub Actions에서 Blender를 설치해 자동 실행.
  2. **MCP 방식 (선택):** 로컬 PC에 Claude Code CLI 또는 Claude Desktop을 설치하고 `claude mcp add blender uvx blender-mcp`로 Blender를 연결해 대화하며 모델링. 결과 GLB만 저장소에 올립니다.
- Remotion 렌더링은 Node + 크롬이 필요하므로 로컬 Windows에서 `npx remotion render` 또는 GitHub Actions로 실행합니다.

---

## 4. 시스템 구조

```
[사업자 초대 링크 wake.estate/i/{inviteCode}]
            │
            ▼
┌──────────────────── apps/web (Vite + React + R3F) ────────────────────┐
│  Zone0 Welcome ─ Zone1 Heritage ─ Zone2 Showroom ─ Zone3 Clean ─ Zone4 Academy │
│  ├─ 3D: Three.js + Spark(스플랫) + GLB(Blender)                             │
│  ├─ UI: 다국어(i18next), 큰 버튼, 클릭 이동 핫스팟                           │
│  └─ AI 패널: 도슨트 채팅/음성                                               │
└──────────────┬───────────────────────────────────────┬──────────────────┘
               │ events / chat                          │ "가입하기"
               ▼                                        ▼
┌──────── Supabase ────────┐                ┌──── 웨이크 전산 (기존) ────┐
│ visits, events, leads    │                │ 가입 페이지 ?ref={code}    │
│ conversations, invites   │◀── webhook ────│ (2단계) 가입완료·로그인 API │
│ content(zones, products) │                └───────────────────────────┘
│ kb_chunks (pgvector)     │
│ compliance_logs          │
│ Edge Functions:          │
│  agent / tts / notify    │──▶ 사업자 알림(카카오 알림톡·이메일)
└──────────────────────────┘
```

---

## 5. 저장소 구조

```
wake-estate/
├─ CLAUDE.md                     # 부록 A
├─ docs/SPEC.md                  # 이 문서
├─ apps/web/                     # 방문자용 3D 웹
│  ├─ src/scene/                 # R3F 장면, 존별 컴포넌트
│  │  ├─ zones/Zone0Welcome.tsx … Zone4Academy.tsx
│  │  ├─ Hotspot.tsx             # 클릭 이동 지점
│  │  ├─ ProductViewer.tsx       # 제품 360° 회전·확대
│  │  └─ SplatLayer.tsx          # Spark SplatMesh 래퍼
│  ├─ src/ui/                    # 채팅 패널, 언어 선택, 저사양 모드 토글
│  ├─ src/agents/client.ts       # Edge Function 호출
│  ├─ src/tracking/              # 이벤트 수집 (초대코드 포함)
│  └─ public/                    # 소형 에셋만. 큰 파일은 CDN
├─ apps/admin/                   # 회사·AAM용 관리자 화면 (콘텐츠 교체, 리드, 대시보드)
├─ supabase/
│  ├─ migrations/*.sql
│  └─ functions/agent, tts, notify, wake-webhook
├─ packages/agents/
│  ├─ roles/docent.md, db-manager.md, onboarding.md, compliance.md, coach.md
│  ├─ compliance/rules.ko.json   # 금칙어·대체 표현
│  └─ kb/                        # 회사 승인 자료 원문 (제품 설명서, 회사 소개, FAQ)
├─ content/zones.json            # 존·핫스팟·제품 배치 (관리자 화면에서 수정)
├─ tools/blender/                # bpy 스크립트 (제품 모델, 쇼룸 소품, GLB 내보내기)
├─ tools/scan/README.md          # 현장 촬영 → 스플랫 변환 절차
└─ remotion/                     # 영상 프로젝트
   ├─ src/InviteVideo.tsx        # 사업자 이름·사진 들어간 초대 영상
   ├─ src/ShowroomTeaser.tsx     # 쇼룸 30초 티저
   └─ src/ProductShort.tsx       # 제품별 세로 쇼츠
```

---

## 6. 기능 명세

### 6-1 공간·조작
- **이동:** 바닥의 핫스팟을 누르면 카메라가 부드럽게 이동 (Matterport식). 키보드 WASD는 PC에서만 선택 기능. 중장년층 기준으로 설계합니다.
- **존 전환:** 화면 하단 큰 버튼 5개(입구·헤리티지·쇼룸·클린·아카데미). 전환 시 다음 존 에셋을 미리 불러옵니다.
- **제품 보기:** 제품을 누르면 전용 뷰어가 열리고 드래그 회전·확대, 원료 영상, "AI에게 물어보기", "구매하기"(웨이크 쇼핑몰 링크) 버튼 제공.
- **저사양 모드:** 스플랫 밀도·그림자·후처리를 끄는 토글. 기기 성능을 감지해 자동 제안.
- **명품 연출:** 따뜻한 3200K 스포트 조명, 대리석·황동·와인색 벨벳 재질, 은은한 배경음(끄기 버튼 필수).

### 6-2 초대 링크·추적
- URL `/i/{inviteCode}` 접속 시 초대 코드를 세션에 저장하고 환영 문구에 사업자 이름 표시.
- 수집 이벤트: `visit_start, zone_enter, hotspot_click, product_view, chat_message, signup_click, consult_request, visit_end` (+ 체류 시간)
- 연락처는 손님이 상담을 요청하며 **동의할 때만** 수집합니다.

### 6-3 AI 직원 5명

| 역할 | 트리거 | 입력 | 출력 |
|---|---|---|---|
| 도슨트 | 방문자 질문, 존 진입 | 질문 + 현재 존 + 언어 + KB 검색 결과 | 답변(텍스트·음성) |
| DB 관리자 | 이벤트 누적 | 방문 이벤트 | 관심도 점수, 리드 요약, 사업자 알림 |
| 온보딩 비서 | 가입 완료 알림(2단계) 또는 수동 등록 | 가입자 정보 | 1·3·7·30일 메시지 |
| 심의 비서관 | **모든 출력 직전** | 다른 AI의 답변 초안 | 통과 / 수정본 / 차단 + 로그 |
| 스폰서 코치 | "사업 상담" 요청 | 리드 + 초대 코드 | 상담 예약, 스폰서 알림 |

**원칙**
1. 도슨트는 `packages/agents/kb`의 승인 자료만 근거로 답합니다(RAG). 근거가 없으면 "담당 사업자님께 연결해 드릴게요"로 넘깁니다.
2. 모든 답변은 심의 비서관을 거친 뒤에만 화면에 나갑니다. 1차는 규칙(금칙어 사전), 2차는 LLM 검수.
3. 화면에 항상 "AI 직원이 안내합니다" 표시.
4. 가입은 항상 초대한 사업자의 추천인 코드로 연결합니다. 코드가 없으면 스폰서 코치가 상담 신청을 받습니다.

**심의 규칙 예시 (`compliance/rules.ko.json`)**
```json
{
  "block": ["치료", "완치", "예방한다", "해독된다", "간 청소", "암", "당뇨에 좋", "월 수입 보장", "누구나 월", "부작용 없"],
  "rewrite": {
    "디톡스": "클린 라이프스타일",
    "해독 프로그램": "21일 클린 루틴 프로그램",
    "면역력 강화": "(승인 문구로 대체 — 회사 확인 필요)"
  },
  "income_policy": "소득 관련 질문에는 공시된 후원수당 자료 링크만 안내한다.",
  "health_policy": "질병·복용 관련 질문은 '전문의와 상담하세요'로 답하고 사업자 연결을 제안한다."
}
```
> 금칙어 목록은 초안입니다. 회사 법무·공제조합 기준으로 확정합니다.

**도슨트 시스템 프롬프트 골격 (`roles/docent.md`)**
```
너는 WAKE 가상 본사의 도슨트다. 언어: {lang}. 현재 위치: {zone}.
- 아래 <kb> 자료에 있는 내용만 말한다. 없으면 모른다고 하고 사업자 연결을 제안한다.
- 효능을 단정하거나 질병을 언급하지 않는다. 소득을 약속하지 않는다.
- 2~4문장으로 짧고 품격 있게 답한다. 존댓말.
- 답변 끝에 다음 행동 1개를 제안한다(예: "쇼룸에서 직접 보시겠어요?").
<kb>{retrieved_chunks}</kb>
```

### 6-4 웨이크 전산 연동 (어댑터 패턴)
```ts
interface WakeAdapter {
  signupUrl(inviteCode: string, lang: string): string;          // 1단계: 링크
  onSignupCompleted?(payload: WakeSignupWebhook): Promise<void>; // 2단계: 웹훅
  verifyMember?(token: string): Promise<MemberProfile>;          // 2단계: 로그인
}
// 1단계는 LinkAdapter만 구현. 전산 업체 API가 확인되면 ApiAdapter 추가.
```

### 6-5 관리자 화면 (apps/admin)
- 존별 배너·공지·이벤트 교체, 제품 추가(GLB 업로드 + 설명), KB 문서 업로드(자동 임베딩)
- 리드 목록, 초대 코드별 깔때기(방문→리드→가입 클릭), 심의 차단 로그
- 권한: 회사 관리자 / AAM 운영자 / 리더 사업자(본인 초대 실적만)

### 6-6 Remotion 영상
- `InviteVideo`: 입력값(사업자 이름, 사진, 언어, 초대 링크 QR)을 받아 15초 세로 영상 생성 → 사업자가 카톡·인스타로 공유.
- `ShowroomTeaser`: `@remotion/three`로 쇼룸 카메라 동선을 녹화해 30초 티저 제작. 대표 미팅 시연용.
- `ProductShort`: 제품별 9:16 쇼츠, 4개 국어 자막.
- 대량 생성은 GitHub Actions 또는 Remotion Lambda. **회사 규모에 따른 Remotion 라이선스 조건을 사용 전 확인.**

---

## 7. 데이터 모델 (초안)

```sql
create table invites (code text primary key, sponsor_name text, sponsor_wake_id text, lang text default 'ko', created_at timestamptz default now());
create table visits  (id uuid primary key default gen_random_uuid(), invite_code text references invites(code), lang text, device text, started_at timestamptz default now(), ended_at timestamptz);
create table events  (id bigserial primary key, visit_id uuid references visits(id), type text, zone text, target text, meta jsonb, at timestamptz default now());
create table leads   (id uuid primary key default gen_random_uuid(), visit_id uuid references visits(id), invite_code text, name text, phone text, consent_at timestamptz, interest_score int, summary text, status text default 'new');
create table conversations (id bigserial primary key, visit_id uuid, role text, agent text, content text, compliance_status text, at timestamptz default now());
create table compliance_logs (id bigserial primary key, conversation_id bigint, rule text, original text, action text, at timestamptz default now());
create table kb_chunks (id bigserial primary key, doc text, lang text, content text, embedding vector(1024));
create table content_blocks (id text primary key, zone text, kind text, data jsonb, updated_by text, updated_at timestamptz default now());
```
- RLS: 방문자는 자기 visit만 쓰기. 리더 사업자는 자기 invite_code 데이터만 읽기.
- 개인정보: phone은 암호화 컬럼, 보관 기간 정책 적용.

---

## 8. 단계별 개발 계획 + Claude Code 프롬프트

각 단계는 **하나의 PR**로 끝냅니다. 프롬프트를 Claude Code에 그대로 붙여 넣으세요.

### M0 · 저장소 준비 (0.5일)
```
docs/SPEC.md를 읽고 모노레포를 만들어줘. apps/web은 Vite+React+TS+@react-three/fiber+@react-three/drei,
three는 r180 이상, @sparkjsdev/spark 2.x 설치. i18next로 ko/en/zh-TW/ja 기본 파일 생성.
CLAUDE.md는 docs/SPEC.md의 부록 A 내용으로 만들고, Vercel 배포 설정(vercel.json)까지 해줘.
```

### M1 · 쇼룸 존 프로토타입 — 대표 미팅 시연용 (1~2주)
```
Zone2Showroom을 먼저 만들어줘. 실제 제품 모델이 없으니 병·박스 모양 플레이스홀더를 코드로 생성하고,
대리석 바닥·황동 진열대·와인색 벽, 3200K 스포트라이트, 부드러운 반사로 명품 부티크 느낌을 내줘.
바닥 핫스팟 클릭으로 카메라 이동, 제품 클릭 시 ProductViewer(회전·확대, 설명 패널, 'AI에게 물어보기' 버튼).
모바일 세로 화면 우선, 하단에 큰 존 이동 버튼. 중급 안드로이드에서 30fps 목표로 그림자·후처리 최소화.
완료 후 Vercel 프리뷰 링크로 확인할 수 있게 해줘.
```
**완료 기준:** 휴대폰 링크로 열어 3초 안에 쇼룸이 보이고, 제품 3개를 돌려 볼 수 있음.

### M2 · 실사 스플랫 + 5개 존 연결 (3~4주)
```
tools/scan/README.md에 현장 촬영 → 가우시안 스플랫(.spz) 변환 절차를 정리해줘.
SplatLayer 컴포넌트로 Spark SplatMesh를 감싸고, 존별로 스플랫 + GLB 소품을 함께 배치해줘.
Spark의 스트리밍 LOD를 켜고, 다음 존 에셋 프리로드, 저사양 모드 토글을 넣어줘.
content/zones.json에서 존·핫스팟·제품 위치를 읽도록 데이터 기반으로 바꿔줘.
```
```
tools/blender/build_products.py를 작성해줘. 원통형 병(라벨 텍스처 슬롯 포함)과 박스 패키지를
파라미터(높이·지름·색상)로 생성하고, 베벨·유리/종이 재질을 적용해 Draco 압축 GLB로 내보내게 해줘.
Windows에서 blender --background --python 으로 실행하는 방법을 README에 적어줘.
```
**완료 기준:** 5개 존을 버튼·핫스팟으로 오가고, 존당 추가 로딩 3초 이내.

### M3 · AI 도슨트 + 심의 필터 + 다국어 (5~6주)
```
supabase/functions/agent를 만들어줘. 흐름: 질문 → kb_chunks 벡터 검색(lang 필터) → 도슨트 초안 생성
→ compliance(규칙 사전 1차 + LLM 검수 2차) → 통과본만 반환, 모든 단계 conversations/compliance_logs 저장.
packages/agents/roles의 프롬프트 파일을 읽어 쓰고, 모델 호출부는 provider 인터페이스로 분리해서
나중에 로컬 LLM으로 바꿀 수 있게 해줘. 화면에는 'AI 직원이 안내합니다' 배지를 항상 표시.
심의 테스트용 질문 100개(tests/compliance.cases.json)와 자동 테스트도 만들어줘.
```
**완료 기준:** 심의 테스트 100건 통과, 4개 국어 답변 확인.

### M4 · 초대 링크·리드·전산 연동 1단계 (7~8주)
```
/i/:inviteCode 라우트, 이벤트 트래킹, 상담 요청 폼(동의 체크 필수), leads 생성과 관심도 점수 계산을 구현해줘.
WakeAdapter 인터페이스와 LinkAdapter(가입 URL에 추천인 코드 자동 삽입)를 만들고 '가입하기' 버튼에 연결.
supabase/functions/notify로 리드 발생 시 사업자에게 알림(우선 이메일, 카카오 알림톡은 인터페이스만).
```

### M5 · 관리자 화면 + 온보딩·코치 + Remotion (9~10주)
```
apps/admin을 만들어줘: 콘텐츠 블록 편집, 제품 GLB 업로드, KB 문서 업로드→임베딩, 초대코드별 깔때기 차트,
심의 차단 로그. 권한은 회사관리자/AAM운영자/리더사업자 3단계(RLS).
remotion/ 폴더에 InviteVideo(사업자 이름·사진·QR 입력, 15초 9:16)와 ShowroomTeaser(@remotion/three로
쇼룸 카메라 동선 30초)를 만들고 GitHub Actions에서 렌더링하는 워크플로를 추가해줘.
```

### M6 · QA·성능·런칭 (11~12주)
```
성능 점검: 첫 화면 번들 5MB 이하, 텍스처 KTX2 변환, 불필요한 리렌더 제거.
기기 테스트 체크리스트(iPhone, 갤럭시 중급, 태블릿, PC) 문서화. 개인정보 처리방침·AI 고지 문구 페이지 추가.
리더 사전 오픈용 초대 코드 100개 일괄 생성 스크립트를 만들어줘.
```

---

## 9. 성능·품질 기준

| 항목 | 기준 |
|---|---|
| 첫 화면 다운로드 | 5MB 이하 (나머지는 존 진입 시 스트리밍) |
| 프레임 | 중급 안드로이드 30fps, PC 60fps |
| 3D 파일 | GLB Draco/meshopt 압축, 텍스처 KTX2, 스플랫 .spz + LOD |
| 접근성 | 버튼 최소 48px, 글자 크기 조절, 배경음 기본 꺼짐 또는 즉시 끄기 |
| 다국어 | 모든 UI 문자열 i18n 키 사용, 하드코딩 금지 |
| 보안 | 서비스 키는 Edge Function에만, 클라이언트엔 anon key만 |

---

## 10. 리스크와 대응

| 리스크 | 대응 |
|---|---|
| 스플랫이 중장년층 폰에서 무거움 | 저사양 모드에서 스플랫 대신 360° 이미지 + GLB로 대체 |
| AI가 금칙 표현 생성 | 2단계 심의, 근거 없는 답변 금지, 대화 전량 로그 |
| 전산 API 미확보 | LinkAdapter로 먼저 오픈, ApiAdapter는 나중에 추가 |
| Blender MCP를 웹 Claude Code에서 못 씀 | bpy 스크립트 + 로컬/Actions 실행으로 대체 |
| Genie 4 접근 불가 | 개발 경로와 무관. 콘셉트 영상은 Remotion 티저로 대체 |

---

## 부록 A — `CLAUDE.md`
저장소의 `wake-estate/CLAUDE.md`로 저장되어 있습니다.

## 부록 B — 참고 링크
- Spark (Three.js용 가우시안 스플랫 렌더러): https://github.com/sparkjsdev/spark · 문서 https://sparkjs.dev
- Blender MCP: https://github.com/ahujasid/blender-mcp
- Google DeepMind Genie 4: https://deepmind.google/genie
- Remotion: https://www.remotion.dev (Three.js 연동: `@remotion/three`)
- Three.js: https://threejs.org · React Three Fiber: https://r3f.docs.pmnd.rs

---

## 진행 현황

| 단계 | 상태 | 비고 |
|---|---|---|
| M0 저장소 준비 | 완료 | npm workspaces 모노레포, apps/web, i18n 4개 언어, vercel.json |
| M1 쇼룸 프로토타입 | 완료 | 플레이스홀더 제품 5종, 핫스팟 이동, ProductViewer, 저사양 모드 |
| 시뮬레이션 데모 | 완료 | 5개 존을 코드로 만든 3D 공간, AI 직원 5명 아바타와 정해진 데모 대화(초안→심의 검수→답변 단계 표시), 상담 신청 데모(저장 없음), 자동 투어 10단계, 운영 시뮬레이션 패널(이벤트·관심도·리드) |
| M2~M6 | 대기 | M2는 현장 촬영본으로 존을 실사로 교체, M3는 데모 대화를 실제 agent 함수로 교체(Supabase·API 키·승인 KB 자료 필요) |
