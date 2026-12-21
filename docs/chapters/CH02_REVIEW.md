# CH02 구현 검증 보고서 · 더미 데이터 UI

## v1.1 재검증 · 2026-12-20

**종합 판정 PASS · BUG-CH02-01 해소.** Chrome에서 더미 할 일 8개를 상세 화면에서 모두 삭제한 뒤 대시보드의 **이후 0건**을 선택했다. `/tasks?group=3#group-3`으로 이동했고, 선택한 그룹의 미완료 항목이 없다는 안내와 일반 빈 목록 안내, 첫 할 일 등록 링크가 함께 표시됐다.

- 검증 담당으로 기존 CH02 지시서, TASK v0.5, PRD의 REQ-LIST-001·AC-04, 이전 검증 기록 및 개발보고서의 v1.1 재작업 인계를 대조했다.
- `main` / `82232dc28f1048ffb34104d4dafa280e388b7cbb` 위 미커밋 작업이 검증 대상이다. 이전 검증 대상의 해시와 대조해 `src/pages/Pages.jsx` 변경(`2b24d3e2e9f95cb8cd498acf4c854c12b87bd11f`), `src/lib/task-list.test.js` 추가(`49bd716512b3e357248fef05334f0cea36b84d0a`), 개발보고서 갱신(`f438fb3c177105a8fc5bd6d55e6f561eee60ea98`)을 확인했다. 나머지 최초 검증 대상 앱 파일은 동일했다.

| 검증 | 재실행 결과 |
|---|---|
| `npm.cmd test` | 4 PASS, 0 FAIL. 기존 3개 검사와 신규 목록 렌더링 회귀 검사. |
| `npm.cmd run build` | 종료 코드 0, 40개 모듈. 기존 React Router 지시어 경고 2건. |
| `node ch02-recheck.tmp.mjs` | Vite preview의 빌드 결과를 헤드리스 Chrome에 연결했다. 정상 그룹 이동, 일부 그룹만 0건인 경우, 로딩·오류·더미 빈 상태, 그룹 선택 없는 빈 목록, 8개 삭제 후 선택한 0건 그룹 안내, 등록·상세·수정·Not Found 기본 동작 등 6개 시나리오가 통과했다. 임시 스크립트는 제거했다. |

TASK-003의 그룹 안내를 충족으로 재판정했다. TASK-002~004의 나머지 기준은 최초 검증 근거와 이번 변경 구간의 회귀 확인을 적용했다. 실제 Firebase 및 Vercel과 TASK-010 최종 인수는 이번 검증 범위 밖이다.

PM 인계: STATUS의 CH02에 검증 PASS와 BUG-CH02-01 해소를 기록하고 사용자에게 CH02 완료 승인을 요청하도록 제안한다. 대상 코드와 STATUS는 수정하지 않았으며 commit/push는 수행하지 않았다.

## 이력 · v1.0 최초 검증

- 버전 1.0 · 2026-12-20 · 문서 검증 및 구현 확인 담당
- 종합 판정 **FAIL** · BUG-CH02-01
- 검증 기준은 `AGENTS.md`, `docs/00_MISSION_CONFIG.md`, `docs/STATUS.md`, 승인된 PRD v0.2와 첫 접속 결정을 반영한 `02_PRD.md` v0.3, 승인된 `03_TASKS.md` v0.5 §2~3, `CH02_INSTRUCTION.md` v1.0 및 `CH02_DEV_REPORT.md` v1.0이다.
- 작업 폴더 `C:\Users\ydkim\Desktop\aia\AA1-2`, 브랜치 `main`, HEAD `82232dc28f1048ffb34104d4dafa280e388b7cbb`. CH02 개발 시작 승인과 TASK·와이어프레임 승인을 STATUS에서 확인했다.

## 검증 대상과 인계 상태

`git status --short --branch`, `git rev-parse HEAD`, `git ls-files --others --exclude-standard`로 개발보고서의 브랜치·기준 커밋 및 미커밋 파일 목록과 일치함을 확인했다.

- 루트: `.gitignore`, `package.json`, `package-lock.json`, `index.html`, `README.md`
- 앱: `src/main.jsx`, `src/App.module.css`, `src/components/UI.jsx`, `src/hooks/useTasks.jsx`, `src/pages/Pages.jsx`, `src/lib/tasks.js`, `src/lib/tasks.test.js`, `src/lib/dummy.js`
- 인계 근거: `docs/chapters/CH02_DEV_REPORT.md`

기획 문서의 기존 변경과 `templates/`의 기존 삭제 상태도 보고서와 일치한다. STATUS의 마지막 기록은 개발 시작 단계이며, 이번 인계와 검증 결과는 PM 갱신 대상이다.

## 실행 근거

| 확인 | 결과 |
|---|---|
| `node --version`, `npm.cmd --version`, `npm.cmd ls --depth=0` | Node v24.19.0, npm 11.17.0, React·React DOM 19.3.1, React Router 7.18.8, Vite 7.3.8. 설치된 의존성을 사용했다. 재설치는 수행하지 않았다. |
| `npm.cmd test` | 3 PASS, 0 FAIL. 달력과 과거 날짜, 필수값 및 Unicode 경계, 날짜 그룹 경계를 확인했다. |
| `npm.cmd run build` | 종료 코드 0, 40개 모듈. React Router의 번들링 지시어 경고 2건. |
| `git check-ignore .env .env.local node_modules/test dist/index.html .vercel/project.json .env.example` | 처음 다섯 경로가 제외되고 `.env.example`은 예외로 확인됐다. 작업 이전에 작성된 시점은 개발보고서를 근거로 삼았다. |
| `curl.exe -sS -o NUL -w '%{http_code}' http://127.0.0.1:5173/` | 인계된 로컬 Vite 서버가 HTTP 200을 응답했다. |
| `node ch02-browser-check.tmp.mjs` | 임시 스크립트로 로컬 서버에 접속한 헤드리스 Chrome에서 14개 시나리오가 PASS, 1개가 FAIL이었다. 스크립트 종료 코드 0과 개별 확인 결과를 구분했다. 재현 절차는 아래에 남겼으며 임시 스크립트는 제거했다. |
| `git diff --check` | 종료 코드 1. 기존 `docs/00_MISSION_CONFIG.md:18`의 EOF 빈 줄을 보고했다. CH02 구현 결함과 무관하다. |

## CH02 완료 기준별 판정

| 범위 | 판정 | 확인 결과와 근거 |
|---|---|---|
| TASK-002.01~03 · REQ-ROUTE-001, REQ-COMP-001 | 충족 | 폴더 분리, 설정과 빌드를 대조했다. Chrome에서 `/`가 기본 미완료 `/tasks`로 이동했고 대시보드·목록·등록·상세·수정 경로에 접근했다. `src/main.jsx`와 `src/components/UI.jsx`에서 공통 헤더의 배치와 세 링크를 확인했다. `/unknown`은 Not Found와 대시보드·목록 복귀 링크를 각각 표시했다. |
| TASK-003.01·003.02 · REQ-LIST-001, REQ-TASK-001 | 불충족 | `src/lib/dummy.js`의 8개 항목과 Chrome의 네 그룹, 미완료 집계, 정상 그룹 이동과 일부 그룹만 0건일 때 안내를 확인했다. 목록·상세의 누락 분류 표시, 기존 값이 채워진 수정 폼, 삭제 취소·확정을 확인했다. 전체 데이터가 0건일 때 그룹 선택 안내는 BUG-CH02-01에 해당한다. |
| TASK-003.03 · REQ-STATE-001, REQ-ROUTE-001 | 충족 | 목록의 로딩·오류·재시도·빈 상태를 Chrome에서 확인했다. 없는 상세와 수정 URL은 할 일 미존재 안내 및 목록 링크를 표시했고 Not Found와 구별됐다. 시연한 오류 문구에 내부 스택이나 설정값이 없었다. |
| TASK-003.04 · REQ-AUTH-001 | 충족 | 공통 하단의 비공유 및 인증 정보 소실 시 재접근 불가 안내를 코드와 Chrome에서 확인했다. |
| TASK-003.05 · REQ-LIST-001, REQ-RENDER-001 | 충족 | Chrome에서 전체 8건, 완료 4건과 기본 미완료 4건을 확인했다. 미완료 1건을 체크하자 행이 즉시 빠지고, 완료 필터에서 체크된 5건을 확인했다. |
| TASK-004.01~02 · REQ-FORM-001, REQ-STATE-001 | 충족 | Chrome에서 빈 제목·마감일·분류와 존재하지 않는 날짜를 거부했다. 이모지 101개 제목과 1,001개 메모가 입력에 남으며 글자 수와 오류가 표시되고 저장이 차단됐다. 유효한 과거 윤년 날짜로 등록했다. `src/components/UI.jsx`, `src/pages/Pages.jsx`, `src/lib/tasks.js`를 대조했다. |
| TASK-004.03~04 · REQ-FORM-001, REQ-COMP-001, REQ-RENDER-001 | 충족 | Chrome에서 제출 중 저장 버튼 비활성화와 진행 표시, 실패 후 값·경로 유지, 재시도 후 목록 반영, 수정 성공 후 상세 반영을 확인했다. 필터·체크·폼 입력의 상태 변화를 확인했다. `src/components/UI.jsx`에서 Button, Header, PageTitle, StatusState, Field, CategorySelect, StatusFilter, TaskCard, SummaryCard, ConfirmDialog의 prop 기반 동작·표시를 확인했다. |

## BUG-CH02-01 · 할 일이 하나도 없을 때 대시보드 그룹 안내 누락

- 심각도 **보통** · CH02 완료 기준 미충족. 관련 요구 및 작업은 REQ-LIST-001, PRD §5·AC-04, TASK-003.02, TASK v0.5 §3, CH02 지시서의 TASK-003 완료 기준이다.
- 재현: 로컬 앱을 처음 열고 목록에서 **전체**를 선택한다. 완료 항목을 포함한 더미 할 일 8개를 상세 화면에서 각각 삭제 확인한다. 삭제 후 목록으로 돌아올 때 필터가 미완료로 돌아오므로 남은 완료 항목을 보려면 전체를 다시 선택한다. 대시보드에서 **이후 0건**을 선택한다.
- 기대: 기본 미완료 목록으로 이동해 목록 상단에 선택한 날짜 그룹의 미완료 할 일이 없다고 표시한다.
- 실제: `/tasks?group=3#group-3`로 이동하지만 “아직 할 일이 없습니다.”라는 일반 빈 상태만 표시한다. 다른 그룹에 할 일이 남아 있을 때는 선택한 그룹이 비었다는 안내가 표시된다.
- 코드 근거와 수정 제안: `src/pages/Pages.jsx:8`에서 그룹 안내를 렌더링하기 전에 `!tasks.length` 분기가 일반 빈 상태를 반환한다. 그룹 진입 안내를 일반 빈 상태와 함께 보여줄 수 있도록 분기를 수정하고, 전체 0건과 선택 그룹만 0건인 경우를 각각 재검증한다.

## 미실행 및 PM 인계

- 실제 Firebase 인증·규칙·원격 CRUD·분류 추가와 Vercel 배포는 CH03 이후 범위다. TASK-010의 최종 수용 기준 판정과 실제 학습자 설명도 이번 구현 검증 범위 밖이다. Chrome 자동 조작과 렌더링을 확인했으며 다른 브라우저나 시각 시안은 검증하지 않았다.
- PM에게 CH02를 **재작업 대기**로 기록할 것을 제안한다. BUG-CH02-01을 수정한 파일 목록을 같은 기준에서 인계받아 다섯 화면과 그룹 이동을 재검증한다. STATUS와 검증 대상 원문은 수정하지 않았으며 commit/push는 수행하지 않았다.
