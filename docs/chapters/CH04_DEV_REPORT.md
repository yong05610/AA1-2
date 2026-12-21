# CH04 개발보고서 · 배포와 최종 인수

- 버전 v1.0 / 2026-12-21 / 개발 담당
- 기준: AGENTS.md, 미션 설정, STATUS, CH04_INSTRUCTION.md v1.0, PRD v0.3, TASK v0.5의 TASK-009~010, CH03_REVIEW.md v1.1 PASS 및 사용자 Vercel 배포·인계 지시.
- 브랜치 main / HEAD 82232dc28f1048ffb34104d4dafa280e388b7cbb 위 미커밋 작업본. 기존 기획·운영 문서 변경과 templates 추적 파일 8개 삭제를 보존했다. STATUS·PRD·TASK·검증보고서는 수정하지 않았다.
- 개발자 배포 및 기본 동작 확인 결과이며, 독립 인수 검증과 사용자 최종 완료 승인을 대신하지 않는다.

## 공개 URL 및 배포 식별자

- 공개 프로덕션 URL: https://aa1-2.vercel.app
- 고정 배포 URL: https://aa1-2-hustq62ki-yong05610-6193.vercel.app
- 배포 ID: dpl_CbWvJWW5zhr24yiV1rBCtWD8AeLe
- 검사 화면: https://vercel.com/yong05610-6193/aa1-2/CbWvJWW5zhr24yiV1rBCtWD8AeLe
- Vercel 프로젝트: yong05610-6193/aa1-2 / prj_m075u2W0VBGN8LkYqMDF9exzocjS
- 작업 공간 요금제 hobby, membership OWNER를 인증된 Vercel API 응답에서 확인했다. 신규 프로젝트 생성·연결과 Production 배포에 성공했다. 유료 기능·Git 자동 배포 연동은 활성화하지 않았다.
- Firebase: CH03에서 검증한 aa1-2-bc2ea / AA1-2-web. 공개 앱에서 익명 인증·서버 CRUD 성공을 확인했다. Firestore 규칙과 앱 구현은 CH03 독립 재검증 작업본을 그대로 사용하며 이번에 규칙을 바꾸거나 재배포하지 않았다.

## TASK별 결과

| 작업 / 연결 기준 | 결과와 근거 |
|---|---|
| TASK-009.01 / REQ-DEPLOY-001, REQ-AUTH-001, REQ-SEC-001 | Vercel 대상·OWNER 권한·Hobby 확인, CLI 작업본 배포. Production 환경에 VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID 4개 별도 등록. vercel.json에 Vite 빌드와 SPA rewrite 적용. CH03 규칙·인증 구현 유지. 실제 공개 브라우저 익명 시작·저장 성공 |
| TASK-009.02 / REQ-ROUTE-001, REQ-TASK-001 | 공개 URL에서 루트 기본 미완료 연결, 다섯 기능 경로 직접 접근·새로고침·공통 헤더, Not Found 복귀 링크 2개, 없는 ID, 원격 CRUD와 완료 체크 저장, 데이터 비공유 안내 확인. 브라우저 11개 시나리오 통과 |
| TASK-009.03 / REQ-DEPLOY-001, REQ-AUTH-001 | README에 실행법·스택·공개 URL·GitHub 링크·익명 정보 소실 한계·공개 검사 명령 기록. 현재 배포가 미커밋 작업본이며 원격 GitHub에 최신 앱 소스가 미반영임도 명시 |
| TASK-010.01 / 검증 대상 인계 | 아래 파일 해시와 배포 ID·공개 URL을 인계. commit/push는 담당·시점 미정으로 실행하지 않음 |
| TASK-010.02~04 / 독립 검증·과제 목표·최종 승인 | 검증팀의 공개 앱 AC-01~14 판정, 사용자 과제 목표 다섯 가지 설명, 동료평가 실제 근거와 최종 완료 결정은 대기. 실행했다고 기록하지 않음 |

## 실행 명령과 실제 결과

| 명령 / 확인 | 실제 결과 |
|---|---|
| vercel.cmd --version | 로컬 CLI 59.11.7 / Node 24.19.0 |
| vercel.cmd whoami / teams ls / project ls | 기존 인증 무효로 초기 조회 차단. 사용자가 새 device login을 직접 승인한 뒤 로그인 성공. 작업 공간과 기존 다른 프로젝트 목록을 확인하여 별도 aa1-2를 생성 |
| vercel.cmd api /v2/teams --raw (필요 필드만 선택) | hobby, OWNER 확인. 토큰과 인증 설정 파일 값은 출력하지 않음 |
| vercel.cmd project add aa1-2 --scope yong05610-6193; vercel.cmd link --yes --project aa1-2 --scope yong05610-6193 | exit 0. 프로젝트 생성·연결. link가 .env.local에 Vercel 로컬 OIDC 설정을 추가했으나 해당 파일과 .vercel/은 Git 및 소스 업로드 제외. OIDC 값은 배포 환경변수에 복사하지 않음 |
| vercel.cmd env add <변수명> production --type config --yes --scope yong05610-6193 | Git 제외 .env.local에서 정확히 4개 Firebase 변수만 읽어 stdin으로 등록. 모두 성공. 값은 명령 인수·보고서·Git에 기록하지 않음 |
| vercel.cmd deploy --prod --yes --scope yong05610-6193 | exit 0, READY, target production. 공개 alias aa1-2.vercel.app 지정 |
| Vercel 원격 빌드 | 원격 CLI 69.4.0, npm 설치 성공, Vite 7.3.8 / 60 modules / 2.90s. JS 862.55kB(gzip 265.81kB). 기존 React Router use client 경고 2건, 500kB chunk 경고 및 npm 설정·install scripts 경고 유지 |
| npm.cmd test (배포 전) | exit 0, 6 PASS / 0 FAIL |
| npm.cmd run build (배포 전) | exit 0, 60 modules, 3.06s. 원격 결과와 같은 asset 이름·크기 |
| CH04_TEST_URL 설정 후 node tests/ch04-public-check.mjs --remote | exit 0, 11 PASS. Vercel 인증 정보 없는 별도 Chrome 프로필로 실제 공개 도메인 검사 |
| Vercel /v6/deployments/<배포ID>/files | 업로드 소스 경로 목록만 조회. 앱 소스·package·index·vercel 설정 등을 확인. .env.local, .vercel/, .local-tools/, 운영 문서·별도 tests/ 파일은 포함되지 않음. src/lib의 기존 .test.js는 빌드 소스 업로드에 포함되지만 런타임 앱에서는 import하지 않음 |
| curl.exe 공개 루트 | HTTP 200 |
| 공개 assets/index-CbMgIP-h.js와 로컬 dist 동명 파일 SHA-256 비교 | 일치: fea85bbcff3df71343a5bb7796e41e1428150e916333e3a3e8de57da8623aa57. 응답 본문은 출력하지 않음 |
| git check-ignore .env.local .vercel/project.json .env.example; git ls-files .env.local | .env.local 및 .vercel/project.json 제외, .env.example 추적 예외 유지, 실제 설정파일 Git 미추적 확인 |
| git diff --check | exit 1. 기존 docs/00_MISSION_CONFIG.md:18 EOF 빈 줄. 기존 문서 수정하지 않음 |

설정 처리 중 실제 실패와 해결: sandbox의 CLI 인증·캐시 접근 EPERM/EACCES는 승인된 권한 재시도로 해결했다. 최초 device 코드가 만료되어 재발급했고 사용자가 직접 승인했다. CLI beta API의 환경변수 JSON 전달은 Invalid JSON 400으로 실패하여 공식 env add stdin 경로로 전환했다. VITE_ 변수의 Secret 등록은 Vercel이 공개 클라이언트 변수라는 이유로 거부했으므로 Config 타입으로 등록했다. Firebase 웹 앱 설정은 클라이언트에 포함되는 공개 설정이며 사용자 데이터 접근 경계는 Firebase 인증과 UID 규칙이다. 서비스 계정·인증 토큰을 VITE_ 변수로 등록하지 않았다. API 전달용 Git 제외 임시 JSON 파일은 시도 후 삭제했다.

## 공개 브라우저 11개 시나리오

1. 루트 HTTP 200, Vercel 로그인 없이 앱 진입, 익명 준비 후 /tasks와 기본 미완료 필터·비공유 안내 표시.
2. Production Firebase 사용자 분류 추가·자동 선택, 과거 윤년 날짜로 할 일 등록 후 상세 확인.
3. /dashboard 직접 접근·새로고침.
4. /tasks 직접 접근·새로고침.
5. /tasks/new 직접 접근·새로고침.
6. 실제 /tasks/:taskId 직접 접근·새로고침.
7. 실제 /tasks/:taskId/edit 직접 접근·새로고침. 3~7의 공통 헤더 링크도 확인.
8. 수정 후 상세 반영, 완료 체크와 필터 갱신, 새로고침 후 저장값 유지.
9. 별도 브라우저 context가 다른 익명 공간의 빈 목록으로 시작.
10. 원격 삭제 후 빈 목록. 대시보드의 0건 그룹 진입 시 선택 그룹 안내와 일반 빈 상태 함께 표시.
11. 없는 상세·수정 ID와 Not Found 구분, Not Found의 대시보드·목록 복귀 링크 각각 동작.

테스트용 할 일 삭제를 확인했다. 익명 테스트 계정과 기본·사용자 분류는 Firebase에 남을 수 있다. 기존 사용자 데이터는 수정하지 않았다.

## 배포 파일·Git 및 재검증 범위

이번 변경: vercel.json, .vercelignore, README.md, tests/ch04-public-check.mjs, 본 CH04_DEV_REPORT.md. CLI가 .gitignore에 중복 추가한 규칙은 정리하여 .env.example 예외를 유지했다. .vercel/project.json 및 실제 .env.local 설정은 로컬 전용이다.

배포 런타임 대상은 index.html, package.json, package-lock.json, vercel.json, src/ 전체의 현재 작업본이다. .vercelignore로 로컬 설정·도구·운영 문서 등을 업로드에서 제외한다. README와 개발보고서 및 공개 테스트 파일은 배포 후 문서 인계용으로 갱신했으며 업로드 제외 대상이므로 런타임 변경이나 재배포가 필요하지 않다. CH03 통과 앱 구현은 수정하지 않았다.

GitHub 링크는 https://github.com/yong05610/AA1-2 이지만 최신 앱 소스는 아직 로컬 미커밋 상태다. 미션 설정의 commit/push 담당·시점이 미정이라 임의 발행하지 않았다. 최종 제출 시 원격 소스와 배포본 일치 확인이 남아 있다. 현재 공개 앱 검증은 위 배포 ID와 아래 작업본 해시를 기준으로 수행한다.

CH03 회귀 근거 연결: BUG-CH03-01(분류 생성 성공 후 조회 실패 복구)과 BUG-CH03-02(현재 필터와 선택 그룹 미완료 여부 분리)는 CH03_REVIEW.md v1.1에서 PASS. 해당 구현을 그대로 배포했다. 공개 앱에서 정상 분류 생성·선택, 완료 필터와 0건 그룹 회귀를 확인했다. 생성 후 조회 실패 주입은 공개 번들에서 새로 실행하지 않았으며 CH03 독립 재검증 근거와 구분한다.

## 검증팀·PM 인계 및 남은 승인

검증팀은 공개 URL과 고정 배포 ID, 현재 main/HEAD 위 미커밋 소스·아래 해시·본 보고서를 대상으로 PRD AC-01~14를 대조하고 CH04_REVIEW.md에 PASS·FAIL·BLOCKED 및 근거를 기록한다. 본 보고서는 개발자의 실행 근거이며 독립 PASS를 대신하지 않는다. PM에도 같은 URL·보고서·대상을 공유한다. 별도 담당 대화 연결을 확인하지 못해 저장 문서와 최종 응답으로 인계한다. 인계 후 대상 코드·배포를 변경하지 않는다. STATUS 갱신은 PM 담당이다.

TASK-010.04의 사용자 과제 목표 설명(컴포넌트 분리, props/state·상태 위치, useEffect·조회 의존성, 비동기 로딩/성공/실패, 라우팅→상태→이벤트→렌더링 연결)은 아직 직접 확인하지 않았다. docs/LEARNING_AND_PEER_REVIEW.md는 연습 자료이며 실제 설명·대면 동료평가 회차를 통과로 기록하지 않았다. 최종 완료는 공개 앱 독립 검증과 과제 목표 설명을 확인한 뒤 사용자 승인으로 결정한다.

미실행: 공개 외부 서비스 장애 유발, Firebase 인증 제공자 비활성화·규칙 재배포, CH03 Emulator 전체 재실행(규칙 미변경), 저속 네트워크 성능 측정, 학습자 설명과 실제 동료평가, Git commit/push. 기존 번들 크기 경고는 남아 있다.

공식 설정 근거: [Vite SPA rewrite](https://vercel.com/docs/frameworks/frontend/vite), [CLI 배포](https://vercel.com/docs/cli/deploy), [환경변수 등록](https://vercel.com/docs/cli/env).

## 검증 작업본 SHA-256
- .gitignore: 53a9a5b6f9f14919d6d8339ddc13c2c9dd8ba7e05e90b58d7319666c21300fa7
- .vercelignore: 9861facee33e4faacbe824f937a921d2e3a733217be7f3050c89d2441697fe0f
- .env.example: 51c92018d63bedd8f957b5160026d6fd9532e50174bb01057d13a2bdd33ae521
- vercel.json: f6c332a938008a26cd1a0f666850fd8d3835324eaa4ec36c475edfbb4b97347f
- index.html: 8fccf057d712ccf4b65bdeda11e8afbfd52f3371ec8eeaff540148c07b46d0fc
- package.json: 860efd352a989383500632aa49c17e659008378f3371bbffebef9bc590a23111
- package-lock.json: d5f498748b804788e820e7c4ce835137e14b188e7bb36c25600e46c2228aa5be
- README.md: 90ac2497517eb1057ef47a9737ec223bd1d1e17678efe8f0a7a6706d11f25142
- firebase.json: fb2aef852aa115384b8bf631a092248426ddf960d472b64c7bbfef45bb44503f
- firestore.rules: 8357a5310bff12391ad588a40033e3913a8925fe0611586cddd5708f8c0a258c
- src/App.module.css: 7ac084716b688caac8fc96a1d080c8f71a052547e688eeb5d7634187b9b7d556
- src/main.jsx: 208255fb2d923ab6cde38cbe3e46552d6655ae2a35cebd3a34dbe71fa07b1919
- src/components/UI.jsx: 05624edb1ce4eb90718b618fbe507a0a2226eaf65e6b0b669d1d16bb97b8decb
- src/hooks/useTasks.jsx: b23a5a0c3ef601a84d8b1af00bc55e885dc98f7a6257b1607738eb4d227ee77a
- src/lib/categories.js: e1865b0e76f4cb152a44eba0e0755463bbb7f7a298c7d6f7d9770a0962fd11a6
- src/lib/categories.test.js: 39dc39cd21b07507675dcb0de667b50871e0a434894b86ad2be5134dee569af7
- src/lib/dummy.js: 8f9c8f225930ed937155be5ddf5ab363d0fb86ce70c3fe548ca0c8698f9fde75
- src/lib/firebase.js: aa95bedcbfa84920d61ddd5ce3158b0a672387056e91091fe0405b62b51ac092
- src/lib/repository.js: 32d787d0f827964f15a3503c3b84468303ff983b86aafe75f09a60627c14c994
- src/lib/task-list.test.js: b599145eae6afe74a189e56590ae48b218d0f08f3d28ab80b59fea7953bd3863
- src/lib/tasks.js: 4d0a859e6f1342eea940926498207828969d3b34d45efc331670e7b61fffd56b
- src/lib/tasks.test.js: c2a5af5b2a172c8bd69bdce4d27384e734baa0f4061cf894ebaf40a44a695ed3
- src/pages/Pages.jsx: 5c3f7bdccae80755b72c23a096ac110de64ea51185b7054db73cfff9a46735d7
- tests/firestore.rules.test.js: c2c79912505a69be9cc60e67eed651d63bb90da819db5bef2a5e0645bcc2d12e
- tests/ch03-browser-check.mjs: e0a091cc374c448b9520277460487c15d6157e42f939be59182cfe9ffbbcdd28
- tests/ch03-failure-check.mjs: 8343d2e2e589ff712468f07b7c8cf82a5bcce1d7c85c925ad03418c96e788a64
- tests/ch03-rework-check.mjs: 969eca6cf7a708bd130f95a75a5c2f4fbef0b16583a3933e01f54a93d3eadf92
- tests/ch04-public-check.mjs: 31dc20ed469a373d6f0d9841d89859e141a22a086d586243fd9339e8794e54ea
