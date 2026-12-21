# CH02 개발보고서

- 버전: 1.0 / 2026-12-20 / 역할: 개발 담당
- 기준: AGENTS.md, docs/00_MISSION_CONFIG.md, docs/STATUS.md, 02_PRD.md v0.3, 03_TASKS.md v0.5, docs/chapters/CH02_INSTRUCTION.md v1.0
- 승인: STATUS의 TASK·와이어프레임 및 CH02 시작 승인 기록 확인.
- 대상: main / HEAD 82232dc28f1048ffb34104d4dafa280e388b7cbb 위 신규 미커밋 파일.
- 상태 제안: 구현 인계, 브라우저 필수 검증 BLOCKED. 개발자 자동 검사 결과와 독립 검증 및 최종 AC 판정은 구분한다.

## 구성과 기존 작업 보존

프로젝트 생성 전에 JavaScript(TypeScript 미사용), React 18 이상, Vite, React Router, CSS Modules 선택을 이 보고서에 먼저 기록하고 .gitignore를 작성했다. 설치 버전은 package-lock.json에 고정했다. 별도 Firebase 연결과 Vercel 배포는 하지 않았다.

착수 시 기존 변경: 01_PLAN.md, 02_PRD.md, docs/00_MISSION_CONFIG.md, docs/02_PRD_REVIEW.md, docs/STATUS.md 수정; 03_TASKS.md, docs/03_TASKS_REVIEW.md, docs/chapters/CH02_INSTRUCTION.md 미추적; templates/의 00_MISSION_CONFIG.md, 01_PLAN.md, 02_PRD.md, 03_TASKS.md, 04_CHAPTER_INSTRUCTION.md, 05_DEV_REPORT.md, 06_REVIEW.md, 07_CHANGELOG.md 삭제. 모두 보존했고 STATUS·TASK를 수정하지 않았다. commit/push 담당·시점은 미정이므로 실행하지 않았다.

## TASK별 구현 및 근거

| TASK | 관련 REQ | 구현 결과 | 실행 근거 / 남은 확인 |
|---|---|---|---|
| TASK-002.01~03 | REQ-ROUTE-001, REQ-COMP-001 | src/pages, components, hooks, lib 분리. 다섯 기능 경로 및 wildcard. 루트에서 /tasks replace 이동. 공통 헤더와 Not Found 복귀 링크 두 개 | 프로덕션 빌드 성공. 실제 브라우저 경로 전환은 미확인 |
| TASK-003.01~05 | REQ-LIST-001, REQ-TASK-001, REQ-STATE-001, REQ-AUTH-001, REQ-COMP-001 | dummy 모듈의 상대 날짜 기반 8건(네 날짜 그룹 각각 완료·미완료), 대시보드 미완료 집계, 그룹 앵커 이동 및 0건 안내, 상태 필터·로컬 완료 체크, 상세 및 수정, 분류 누락 안내. 공통 상태 컴포넌트 및 재시도. 데이터 비공유 안내 | 날짜 그룹 경계 자동 검사 통과. 화면 시연 미확인. 실제 인증은 다음 챕터 |
| TASK-004.01~04 | REQ-FORM-001, REQ-STATE-001, REQ-COMP-001, REQ-RENDER-001 | controlled 폼, 필수값·실제 달력 검증, 과거 허용, trim 후 코드 포인트 길이 검증. 초과 입력 허용·오류와 글자 수. 900ms 더미 비동기 저장, 제출 중 비활성화, 실패 시 입력 보존. 등록 후 목록·수정 후 상세 이동 | 달력·필수값·Unicode 경계 검사 통과. UI 제출 및 실패 재시도는 미확인 |

prop을 받는 재사용 컴포넌트: Button(children/busy), Header(title), PageTitle(title/description), StatusState(kind/title/onRetry), Field(value/error/multiline/limit), CategorySelect(options/value), StatusFilter(value/onChange), TaskCard(task/category/onToggle), SummaryCard(label/count/index), ConfirmDialog(open/onConfirm/onCancel). src/components/UI.jsx 참조.

상태 흐름: StatusFilter 이벤트가 TaskList의 filter state를 변경하여 표시 배열을 갱신한다. TaskCard의 체크 이벤트가 Provider tasks를 변경하여 현재 필터를 재적용한다. 폼 change가 values를 갱신하고 validate 결과로 오류를 표시하며, 성공 저장이 Provider 및 경로를 바꾼다. Provider와 useTasks를 통해 이후 원격 데이터로 교체할 경계를 분리했다.

## 실행 명령과 실제 결과

- npm.cmd install: 최초 sandbox 안에서는 registry 요청 EACCES로 실패. 승인된 권한 재시도에서 21개 패키지 설치, audit 0 vulnerabilities. esbuild postinstall allow-scripts 경고가 있었으나 빌드는 성공했다.
- npm.cmd run build: exit 0, Vite 7.3.8, 40 modules, 951ms. JS 274.18kB(gzip 87.73kB), CSS 3.35kB. react-router의 use client 지시 무시 경고 2건.
- npm.cmd test: exit 0, 3 tests PASS / 0 FAIL. 윤년·없는 날짜·과거 날짜, trim/emoji 코드 포인트의 100/101 및 1000/1001 경계, 필수 제목·분류, 날짜 -1/0/1/30/31일 경계를 확인.
- npm.cmd run dev: 최초 sandbox에서 esbuild 디렉터리 접근 거부로 종료. 승인된 권한 재시도에서 Vite ready 267ms, http://127.0.0.1:5173/ 서버 실행. 인계 시 서버를 유지했다.
- git diff --check: 기존 미션 설정 파일의 EOF 빈 줄 경고로 exit 1. 기존 문서는 수정하지 않았다.

## 브라우저 직접 확인 및 미실행

직접 확인 성공한 앱 동작은 없다. 통과로 판정하지 않는다.

브라우저 호스트 unavailable → cua 연결 continuation 만료 → native Chrome 연결 재시도 중 입력 감지 및 stream destroyed 오류가 발생했다. 마지막 도구 응답은 사용자가 물리 Escape로 Computer Use를 중단했다고 알렸으며, 이후 UI 조작을 중단했다.

따라서 필수 브라우저 검증은 BLOCKED: 첫 접속, 다섯 화면 이동, Not Found 링크 두 개, 없는 ID 상세·수정, 필터·체크 즉시 반영, 폼 오류·제출 중·실패·성공 이동, 누락 분류와 공통 상태의 실제 렌더링을 검증 담당이 확인해야 한다. 자동 검사와 빌드만으로 이 항목을 PASS로 기록하지 않는다.

재현 방법: 목록 상단 더미 조회 상태에서 로딩/오류/빈 데이터 선택. 폼의 더미 저장 실패 시연 체크 후 유효 입력으로 저장. 실패 체크 해제 후 재시도. /tasks/task-7에서 누락 분류 확인. /tasks/missing 및 /tasks/missing/edit에서 없는 ID, /unknown에서 Not Found 확인. 이후 그룹의 미완료 체크 후 대시보드 0건 그룹 진입으로 안내 확인.

Firebase 인증·규칙·원격 CRUD·분류 추가 및 배포는 CH03 이후이므로 미실행. 변경은 탭 메모리 전용이고 새로고침 시 더미 초기화. 최종 수용 기준은 TASK-010에서 별도 판정한다.

## 변경 파일 및 검증 인계

검증 대상 신규 미커밋 파일 전체:

- .gitignore
- package.json, package-lock.json, index.html, README.md
- src/main.jsx, src/App.module.css
- src/components/UI.jsx
- src/hooks/useTasks.jsx
- src/pages/Pages.jsx
- src/lib/tasks.js, src/lib/tasks.test.js, src/lib/dummy.js
- docs/chapters/CH02_DEV_REPORT.md (본 보고서)

검증 담당 인계: 위 main/HEAD 위 미커밋 파일을 대상으로 요구사항·지시서·실행 근거를 대조하고 docs/chapters/CH02_REVIEW.md에 PASS·FAIL·BLOCKED 및 BUG/REQ/TASK 근거를 기록해 PM에게 전달한다. 브라우저 미확인을 우선 해소해야 한다. 인계 후 대상 코드를 변경하지 않는다.

PM 공유: 본 보고서 경로와 같은 검증 대상을 전달한다. STATUS 갱신은 PM 담당이며 브라우저 필수 확인이 남아 있어 CH02 완료로 기록하지 말 것을 제안한다. 별도 PM/검증 대화 연결은 확인되지 않아 저장된 본 문서와 최종 응답을 인계 수단으로 사용한다.

## v1.1 재작업 인계 · BUG-CH02-01

- 근거: CH02_REVIEW.md v1.0의 재현 절차와 수정 제안, 사용자 수정 지시.
- 관련: REQ-LIST-001 / PRD §5·AC-04 / TASK-003.02 / CH02 지시서 TASK-003.
- 원인: 전체 tasks가 0건이면 일반 빈 상태 분기로 들어가 선택 그룹 안내 렌더링을 건너뛰었다.
- 수정: src/pages/Pages.jsx에서 선택 그룹 안내를 정상 조회 상태의 독립 영역으로 옮겼다. 전체 데이터 0건에서도 그룹 안내와 일반 빈 상태·첫 등록 링크를 함께 표시한다. 로딩·오류·더미 빈 데이터 모드에서는 해당 안내를 표시하지 않는다. 목록 화면을 TaskListView로 분리하고 TaskList는 기존 useTasks 데이터를 전달한다.
- 추가 파일: src/lib/task-list.test.js. 실제 목록 컴포넌트를 Vite SSR과 React renderToStaticMarkup으로 렌더링하는 회귀 검사다. 전체 데이터 0건과 그룹 선택, 일부 그룹만 0건, 그룹 선택 없는 빈 목록, 선택 그룹에 데이터가 있는 경우를 검사한다. 브라우저 실행 검사와는 구분한다.
- 최종 실행: npm.cmd test → exit 0, 4 PASS / 0 FAIL (신규 렌더링 회귀 검사 및 기존 3건). npm.cmd run build → exit 0, 40 modules, 905ms. 기존 React Router use client 경고 2건은 동일하다.
- 미실행: 이번 수정에 대한 실제 브라우저 클릭 재현은 수행하지 않았다. 검증 담당이 기존 보고서의 8개 항목 삭제 → 대시보드 이후 0건 선택 절차로 재검증해야 한다. 자동 검사에서 입력 데이터 0건을 직접 전달하여 동일한 렌더링 조건을 확인했다.
- 검증 대상: main / HEAD 82232dc28f1048ffb34104d4dafa280e388b7cbb 위 미커밋 작업. 이전 인계 파일에 이번 수정 src/pages/Pages.jsx, 신규 src/lib/task-list.test.js, 갱신된 본 보고서를 포함한다. 기존 기획 문서 변경·templates 삭제 및 다른 담당의 CH02_REVIEW.md, docs/LEARNING_AND_PEER_REVIEW.md는 보존했다.
- 검증 담당·PM 공유: 본 보고서 v1.1과 위 대상을 재인계한다. 상태를 검증 대기로 제안하며, CH02_REVIEW.md의 FAIL 해소 판정과 STATUS 갱신은 각각 검증 담당과 PM이 수행한다. 검증보고서 원문은 수정하지 않았다. commit/push는 담당·시점 미정으로 미실행. 재인계 이후 대상 코드 변경을 중단한다.
