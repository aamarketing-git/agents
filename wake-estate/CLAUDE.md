# WAKE Virtual Estate

## 무엇을 만드는가
와인코리아 WAKE 사업부의 웹 3D 가상 본사. 상세 명세는 docs/SPEC.md.

## 스택
- apps/web: Vite + React + TypeScript + @react-three/fiber + drei, three r180+, @sparkjsdev/spark 2.x
- 백엔드: Supabase (Postgres + pgvector + Edge Functions), 배포: Vercel, 큰 3D 파일: CDN
- 영상: remotion/ (Remotion + @remotion/three)
- 3D 에셋: tools/blender/*.py (bpy) → GLB

## 반드시 지킬 것
- 모든 AI 출력은 compliance 단계를 거친 뒤에만 사용자에게 노출한다.
- 효능 단정·질병 언급·소득 약속 표현을 코드·카피·프롬프트 어디에도 넣지 않는다.
- UI 문자열은 i18n 키로만 작성한다 (ko, en, zh-TW, ja).
- 모바일 우선. 새 3D 기능은 저사양 모드에서 꺼지거나 가벼운 대체물이 있어야 한다.
- 개인정보는 동의 체크 후에만 저장하고, 서비스 키는 클라이언트 코드에 넣지 않는다.
- 회원가입·계보·수당은 웨이크 전산 소관. 이 프로젝트는 가입 전 리드만 저장한다.

## 작업 방식
- 한 작업 = 한 PR. 변경 파일 목록과 확인 방법(프리뷰 URL, 테스트 명령)을 PR 설명에 적는다.
- 개발자는 Windows + 웹 Claude Code 사용. 로컬 실행 명령은 PowerShell 기준으로 안내한다.
- 수정 시 전체 파일을 다시 붙이게 하지 말고 바뀐 파일만 커밋한다.

## 이 저장소에서의 위치
- 이 프로젝트는 `aamarketing-git/agents` 저장소의 `wake-estate/` 폴더에 있다. 모든 경로는 이 폴더 기준이다.
- 명령은 `wake-estate/`에서 실행한다: `npm install` → `npm run dev` (apps/web 개발 서버).
