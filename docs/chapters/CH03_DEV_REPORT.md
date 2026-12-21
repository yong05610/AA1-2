# CH03 개발보고서 · Firebase 연동

- 버전 v1.0 / 2026-12-20 / 개발 담당
- 기준: AGENTS.md, docs/00_MISSION_CONFIG.md, docs/STATUS.md, PRD v0.3, TASK v0.5의 TASK-005~TASK-008, CH03_INSTRUCTION.md v1.0, CH02 개발보고서 및 재검증 v1.1 PASS.
- 사용자 CH03 시작 승인 및 사용자 콘솔 생성 과정을 확인했다. 사용자 생성 Firebase 프로젝트 `aa1-2-bc2ea`, 웹 앱 `AA1-2-web`, `(default)` Firestore Standard / Native를 연결했다. Spark 요금제는 사용자가 제공한 콘솔 화면에서 확인했다. 유료 기능과 Vercel 배포는 활성화하지 않았다.
- 기준 브랜치 main / HEAD 82232dc28f1048ffb34104d4dafa280e388b7cbb 위 미커밋 변경. 개발 결과는 재검증 대기이며 CH03 완료 또는 최종 AC 판정이 아니다.

## 기존 작업 및 역할 경계

기존 01_PLAN.md, 02_PRD.md, docs/00_MISSION_CONFIG.md, docs/02_PRD_REVIEW.md, docs/STATUS.md 변경, templates 추적 파일 8개 삭제, CH02 앱과 보고서 및 검증보고서, docs/LEARNING_AND_PEER_REVIEW.md 등 미커밋 작업을 보존했다. 이번 작업에서 STATUS·PRD·TASK·검증보고서는 수정하지 않았다. commit/push 담당·시점은 미정이므로 실행하지 않았다.

## TASK별 결과와 연결 근거

| 작업 / 관련 REQ | 구현 결과 | 확인 근거 |
|---|---|---|
| TASK-005.01~02 / REQ-AUTH-001 | 설정은 Git 제외 .env.local에 저장. onAuthStateChanged와 signInAnonymously로 시작하고 UID 준비 전 Firestore 요청을 막는다. StrictMode 관찰자 사이에 익명 로그인 진행 요청을 공유한다. 인증/조회 오류 및 재시도, 인증 전환 시 이전 데이터 비우기 적용 | 실제 프로젝트·웹 앱 CLI 조회, 사용자 익명 인증 활성화 화면, 브라우저 익명 시작과 새로고침 유지·별도 context 분리 확인 |
| TASK-005.03 / REQ-SEC-001 | firestore.rules에 UID 본인 task CRUD 및 category read/create만 허용. category update/delete, 미인증, 다른 UID, 지정되지 않은 경로는 거부. 검증 후 실제 프로젝트에 규칙 적용 | Emulator 소유자 허용 및 미인증·타 UID 읽기/쓰기/삭제 거부 검사 통과. Firebase deploy compilation 및 release 성공 |
| TASK-005.04 / REQ-CATEGORY-001 | 정규화 이름을 encodeURIComponent한 고정 ID로 기본 분류 4개 초기화. transaction의 모든 read 후 없는 문서만 생성 | Emulator 동시 initialize 호출 후 정확히 4개, 실제 StrictMode 앱 시작에서 기본 분류 4개 |
| TASK-006.01~03 / REQ-TASK-001, REQ-STATE-001 | UID별 서버 목록·상세 조회, 등록·수정·삭제, serverTimestamp. 수정 transaction에서 미존재 문서 생성 방지. 화면 경로 진입마다 조회하고 성공 이동 후 새 화면에서 재조회. custom hook으로 상태·요청 흐름 분리. 읽기 오류와 미존재 분리, 삭제 실패 시 상세 유지, 제출/삭제 중 중복 방지 | Emulator repository CRUD·없는 문서 수정 거부. 실제 브라우저 등록→목록, 수정→상세, 새로고침 유지, 삭제 취소/성공. 제어된 실패로 입력·경로 유지와 재시도 확인 |
| TASK-007.01~03 / REQ-CATEGORY-001, REQ-FORM-001 | 폼 내 분류 추가와 자동 선택. trim 후 Unicode 1~30자, NFKC→trim→연속 공백 축약→소문자 정규화. 고정 ID transaction으로 기본·사용자 분류 중복 방지. 오류·진행·재시도 및 중복 제출 잠금 | 단위 경계 검사, Emulator 동시 정규화 중복 생성은 한 건만 성공, 실제 브라우저 분류 자동 선택과 중복 거부 |
| TASK-008.01~04 / REQ-LIST-001, REQ-CHECK-001, REQ-RENDER-001 | 기존 날짜 그룹·정렬·집계를 원격 데이터에 적용. 기본 미완료, 전체/완료 필터 및 빈 조건 구분. 체크 즉시 반영, 항목 ID별 ref 잠금과 비활성화, 필터 전환으로 숨겨져도 잠금 유지. 쓰기 실패 시 복원. 쓰기 성공 후 재조회만 실패하면 저장값 유지와 별도 안내 | 날짜 경계 단위 검사, 실제 브라우저 체크·필터·새로고침, 전체 빈 상태/그룹 0건 회귀, 제어된 체크 실패 복원·재시도·저장 후 읽기 실패 검사 |

재사용 UI와 일반 화면 경로는 유지했다. CH02 더미 조회·저장 실패 제어와 더미 데이터 안내는 실제 앱에서 제거했다. src/lib/dummy.js는 기존 CH02 자료로 남지만 앱 데이터 계층에서는 사용하지 않는다. 참조 분류가 없으면 목록·상세에서 기존 `분류 확인 필요` 표시를 유지한다.

## 실행 명령 및 실제 결과

| 명령 | 결과 |
|---|---|
| firebase.cmd apps:list WEB --project aa1-2-bc2ea | AA1-2-web 등록 확인, exit 0 |
| firebase.cmd firestore:databases:list 및 firestore:databases:get '(default)' --project aa1-2-bc2ea | default Standard / Native 확인, exit 0 |
| firebase.cmd apps:sdkconfig WEB … --project aa1-2-bc2ea --json | stdout 설정을 파싱하여 화면에 키를 출력하지 않고 .env.local 저장. 설정값·토큰은 보고서와 커밋에 기록하지 않음 |
| npm.cmd install 및 --save-dev 설치 | Firebase SDK, 규칙 검사, Playwright 준비. 최종 audit 151 packages, 0 vulnerabilities. install script allow-scripts 경고가 있었으나 테스트·빌드 실행에 성공 |
| npm.cmd test | 최종 exit 0, 6 PASS / 0 FAIL: 날짜·필수값·Unicode·분류 정규화·CH02 빈 그룹 렌더링 |
| firebase.cmd emulators:exec --only firestore --project demo-aa1-2 "npm.cmd run test:rules" | exit 0, 3 PASS / 0 FAIL. 아래 테스트 파일 참조. 거부 시 출력되는 PERMISSION_DENIED는 의도된 거부 검사의 근거 |
| firebase.cmd deploy --only firestore:rules --project aa1-2-bc2ea | 규칙 compiled successfully, released rules, Deploy complete / exit 0. 원격 CRUD 연결 검사는 이 적용 후 실행 |
| npm.cmd run dev | Vite 7.3.8 ready, http://127.0.0.1:5173/ 실행. 인계용으로 서버 유지 |
| node tests/ch03-browser-check.mjs --remote | 최종 exit 0 / 7 PASS. 실제 Firebase와 별도 Chrome 임시 프로필 사용 |
| node tests/ch03-failure-check.mjs --remote | 최종 exit 0 / 5 PASS. 실패만 로컬 모듈로 주입하고 성공 요청은 실제 Firebase 사용. 원격 규칙 변경 없음 |
| npm.cmd run build | 최종 exit 0, 60 modules, 3.22s. JS 862.16kB / gzip 265.71kB, CSS 3.35kB. React Router use client 무시 2건 및 500kB chunk 경고 |
| git check-ignore .env.local .local-tools/jre.zip; git ls-files .env.local | 두 로컬 경로 제외 및 설정 파일 미추적 확인 |
| git diff --check | exit 1, 기존 docs/00_MISSION_CONFIG.md:18 EOF 빈 줄. 기존 문서 수정하지 않음 |

## 브라우저에서 확인한 동작

실제 Firebase 연결 시나리오 7건:

1. 첫 접속 익명 인증 후 /tasks 기본 미완료로 이동, 기본 분류 4개 준비.
2. 폼에서 사용자 분류 추가·자동 선택, 정규화 중복 거부.
3. 과거 윤년 날짜 등록, 원격 목록 반영, 새로고침 유지, 상세 메모 및 수정 후 상세 반영.
4. 완료 체크 직후 미완료 목록에서 제거, 완료 필터와 새로고침 후 저장값 유지.
5. 다른 browser context에서 동일 앱 접속 시 별도 익명 공간과 빈 목록.
6. 삭제 취소 시 상세 유지, 삭제 성공 후 빈 목록. 대시보드 이후 0건 진입 시 선택 그룹 안내 및 일반 빈 상태 동시 표시(BUG-CH02-01 회귀).
7. 없는 상세·수정 ID와 Not Found 구분, Not Found 복귀 링크 확인.

요청 실패를 제어한 별도 브라우저 시나리오 5건:

1. 제출 중 저장 버튼 비활성화. 실패 후 입력·등록 경로 유지, 재시도 성공.
2. 전체 필터에서 체크 후 완료/전체로 바꿔도 pending 체크 비활성화, 실패 후 이전 값 복원 및 단일 쓰기 확인. 재시도 성공.
3. 완료 쓰기는 성공하고 후속 읽기만 실패할 때 저장된 값을 되돌리지 않고 재조회 안내.
4. 삭제 실패 후 상세 유지, 재시도 성공.
5. 서버 조회 실패 안내 후 다시 시도로 복구.

초기 테스트 시 Playwright 캐시 브라우저 버전 불일치로 실행 실패하여 설치된 Chrome channel로 전환했다. 완료 항목이 즉시 숨겨지는 동작에 맞춰 자동 검사의 check 후처리를 click으로 바꿨다. 조회 실패 테스트의 일반 alert 대기는 이전 알림을 잡을 수 있어 해당 오류 제목을 기다리도록 수정했다. 최종 저장소 테스트 파일 실행 결과만 위 최종 PASS에 사용했다.

## 환경 처리 및 미실행·잔여 사항

- npm 최초 sandbox 요청은 EACCES, CLI 최초 로컬 인증 설정 접근은 EPERM이었다. 승인된 권한 재시도로 해결했다.
- Java가 없어 공식 Adoptium API에서 portable JRE 21을 .local-tools에 다운로드하고 제공 SHA-256과 비교 후 압축 해제했다. 해당 폴더는 Git 제외다. Emulator 실행 명령에서는 이 Java의 JAVA_HOME/PATH를 프로세스에만 적용했다. 전역 환경은 변경하지 않았다.
- 렌더링 회귀 검사의 Vite 의존성 자동 사전 번들링이 sandbox 접근 제한을 일으켜 테스트 서버의 optimizeDeps discovery를 끄고 해결했다. 최종 npm test는 sandbox에서 통과했다.
- 실제 인터넷 단절·Firestore 서비스 장애·익명 제공자 비활성화 조작은 하지 않았다. 오류 UI 검사는 별도 테스트 브라우저에서 repository 실패를 주입했다. 보안 허용·거부는 실제 Emulator에서 검증했으며 원격 보안 거부를 만들기 위해 프로젝트 규칙을 바꾸지 않았다.
- 테스트용 익명 사용자·분류 데이터가 프로젝트에 남을 수 있다. 최종 성공 시나리오의 테스트 할 일은 삭제했다. 중간 실패 테스트의 별도 익명 공간에는 테스트 할 일이 남을 수 있다. 기존 사용자 데이터를 삭제하지 않았다.
- 실제 분류 문서 누락 상태의 원격 브라우저 재현은 이번에 별도 실행하지 않았다. 기존 fallback 코드를 유지했으며 CH02 검증 근거와 구분한다.
- JS 번들 크기 경고는 남아 있다. 기능 검사와 빌드는 성공했지만 저속 환경 성능은 측정하지 않았다.
- Vercel 배포, 최종 TASK-010 AC 판정과 학습자 설명은 CH04 범위로 미실행.

## 변경 파일 및 검증 담당·PM 인계

CH03 변경·추가 파일:

- .gitignore, .env.example, firebase.json, firestore.rules
- package.json, package-lock.json, README.md
- src/main.jsx, src/components/UI.jsx, src/hooks/useTasks.jsx, src/pages/Pages.jsx
- src/lib/firebase.js, src/lib/repository.js, src/lib/categories.js, src/lib/categories.test.js, src/lib/task-list.test.js
- tests/firestore.rules.test.js, tests/ch03-browser-check.mjs, tests/ch03-failure-check.mjs
- docs/chapters/CH03_DEV_REPORT.md

검증 대상은 main / 82232dc28f1048ffb34104d4dafa280e388b7cbb 위의 현재 미커밋 앱 전체와 위 파일이다. CH02에서 인계한 index.html, src/App.module.css, src/lib/tasks.js, src/lib/tasks.test.js 등의 기존 파일도 실행 의존성으로 포함한다. 실제 연결 설정은 동일 작업 폴더의 Git 제외 .env.local을 사용하며 다른 PC 인계 시 별도 안전한 설정이 필요하다.

검증 담당은 본 보고서와 실제 코드를 대조하고 CH03_REVIEW.md에 PASS·FAIL·BLOCKED 및 REQ/TASK/BUG 근거를 기록해 PM에게 전달한다. PM은 본 보고서 경로와 같은 검증 대상을 공유받아 STATUS를 검증 대기로 갱신할 것을 제안한다. 별도 담당 대화 연결을 확인하지 못했으므로 저장 문서와 최종 응답으로 인계한다. 보고서 완료 후 검증 대상 코드를 변경하지 않는다. commit/push 미실행.

공식 근거: [익명 인증](https://firebase.google.com/docs/auth/web/anonymous-auth), [소유 UID 접근 조건](https://firebase.google.com/docs/firestore/security/rules-conditions), [트랜잭션](https://firebase.google.com/docs/firestore/manage-data/transactions), [Java 테스트 런타임 배포 방법](https://adoptium.net/installation/ci-scripts/).

### 인계 파일 SHA-256
- .gitignore: 8c3857d9618bb70d54c9eee35dea74aa62806e1d750bf211e9c6434987f7909d
- .env.example: 51c92018d63bedd8f957b5160026d6fd9532e50174bb01057d13a2bdd33ae521
- firebase.json: fb2aef852aa115384b8bf631a092248426ddf960d472b64c7bbfef45bb44503f
- firestore.rules: 8357a5310bff12391ad588a40033e3913a8925fe0611586cddd5708f8c0a258c
- package.json: 860efd352a989383500632aa49c17e659008378f3371bbffebef9bc590a23111
- package-lock.json: d5f498748b804788e820e7c4ce835137e14b188e7bb36c25600e46c2228aa5be
- README.md: 09f85bd85517cb1e76858b8b0add0b36771f578a96788edda6d176e79721ae6b
- src/main.jsx: 208255fb2d923ab6cde38cbe3e46552d6655ae2a35cebd3a34dbe71fa07b1919
- src/components/UI.jsx: 05624edb1ce4eb90718b618fbe507a0a2226eaf65e6b0b669d1d16bb97b8decb
- src/hooks/useTasks.jsx: 9b76183ea711271827c4343c5a65eb9756bcc227b3dc4e9b404cd254761d123e
- src/pages/Pages.jsx: 51ea40363f36775249aac2d9476b68c404c5f5f039697f6d5d22b41180676fe2
- src/lib/firebase.js: aa95bedcbfa84920d61ddd5ce3158b0a672387056e91091fe0405b62b51ac092
- src/lib/repository.js: 32d787d0f827964f15a3503c3b84468303ff983b86aafe75f09a60627c14c994
- src/lib/categories.js: e1865b0e76f4cb152a44eba0e0755463bbb7f7a298c7d6f7d9770a0962fd11a6
- src/lib/categories.test.js: 39dc39cd21b07507675dcb0de667b50871e0a434894b86ad2be5134dee569af7
- src/lib/task-list.test.js: b599145eae6afe74a189e56590ae48b218d0f08f3d28ab80b59fea7953bd3863
- tests/firestore.rules.test.js: c2c79912505a69be9cc60e67eed651d63bb90da819db5bef2a5e0645bcc2d12e
- tests/ch03-browser-check.mjs: e0a091cc374c448b9520277460487c15d6157e42f939be59182cfe9ffbbcdd28
- tests/ch03-failure-check.mjs: 8343d2e2e589ff712468f07b7c8cf82a5bcce1d7c85c925ad03418c96e788a64

## v1.1 재작업 기록 · 2026-12-21

- 근거: CH03_REWORK_01.md v1.0, CH03_REVIEW.md v1.0의 BUG-CH03-01·02, 사용자 재작업 지시.
- 역할: 개발 담당. AGENTS.md·미션 설정·STATUS·재작업 지시서·검증보고서와 실제 코드를 확인했다.
- 기준: main / HEAD 82232dc28f1048ffb34104d4dafa280e388b7cbb 위 CH03 미커밋 작업본. 기존 기획·운영 문서 변경과 templates 삭제를 보존했다. STATUS 및 검증·재작업 지시서 원문을 수정하지 않았다.

### 결함별 수정 및 확인 결과

| 결함 / 연결 기준 | 수정 | 실제 확인 |
|---|---|---|
| BUG-CH03-01 / TASK-007.01·007.03 / REQ-CATEGORY-001 / AC-14 | useTasks의 분류 생성 성공과 후속 목록 조회 실패를 분리했다. 생성이 성공하면 확정된 ID와 trim한 표시 이름을 현재 선택 목록에 먼저 추가한다. 후속 조회만 실패하면 저장 성공·갱신 실패를 구분한 안내를 제공하고 ID를 반환해 현재 폼에서 자동 선택한다. 추가 쓰기로 복구할 필요가 없다. 실제 중복 생성 오류는 기존 오류 경로 유지 | 실제 Firebase 분류 생성 후 앱에 반환되는 직후 조회만 실패시켰다. 등록 및 수정 폼 각각 새 분류 선택, 제목·마감일·메모 유지, 실제 원격 해당 ID 문서 수 1건, 생성 요청 1회와 중복 제출 방지를 확인했다. 정상 추가 자동 선택과 실제 NFKC/공백/대소문자 중복 거부도 확인 |
| BUG-CH03-02 / TASK-008.02·008.03 / REQ-LIST-001 / AC-04·AC-05 | 선택 그룹의 미완료 존재 여부를 전체 tasks에서 날짜 그룹과 isCompleted로 계산한다. 현재 상태 필터가 적용된 visible 배열과 별도 판단한다 | 원격 기한 지난 미완료 1건으로 대시보드 기한 지남 진입 후 완료 필터 선택: 필터 빈 결과만 표시, 미완료 그룹 0건 오안내 없음. 전체 보기에서 해당 행 복원. 정말 빈 그룹과 완료 항목만 있는 그룹의 안내 및 전체 데이터 0건 CH02 회귀도 확인 |

### 실행 명령과 결과

- `npm.cmd test`: exit 0, 6 PASS / 0 FAIL. 기존 날짜·필수값·Unicode·분류 정규화·CH02 빈 그룹 렌더링 회귀.
- `npm.cmd run build`: exit 0, 60 modules, 3.30s. JS 862.55kB / gzip 265.81kB. 기존 React Router 지시어 경고 2건 및 500kB chunk 경고는 동일하다.
- `node tests/ch03-rework-check.mjs --remote`: 최종 exit 0, 7 PASS. 별도 헤드리스 Chrome 컨텍스트와 실제 Firebase를 사용했다. 실패는 테스트 브라우저의 repository 모듈에서 생성 직후 조회에만 주입했다. 저장 자체와 원격 문서 수 확인은 실제 Firebase 요청이다. 규칙은 변경하지 않았다.
- v1.0 인계 파일 SHA-256과 비교: 19개 중 src/hooks/useTasks.jsx, src/pages/Pages.jsx만 변경. 나머지 17개는 동일하다. 신규 회귀 테스트와 본 보고서를 추가 인계한다.

브라우저 7개 시나리오:

1. 등록 폼에서 분류 저장 성공·직후 조회 실패: 새 분류 자동 선택, 할 일 입력 유지, 원격 1건, 요청 중 중복 생성 방지. 해당 분류로 할 일 저장·상세 표시까지 확인.
2. 수정 폼에서도 동일 실패와 입력 유지·새 분류 선택 확인.
3. 정상 분류 추가 자동 선택과 실제 정규화 중복 오류 유지.
4. 미완료 1건 그룹에서 완료 필터 전환 시 조건 빈 결과와 전체 보기 동작, 미완료 그룹 오안내 없음.
5. 다른 그룹에 할 일이 남아 있지만 선택 그룹이 정말 비었을 때 그룹 안내.
6. 선택 그룹에 완료 항목만 있을 때 완료 필터로 항목을 표시해도 미완료 0건 안내 유지.
7. 모든 할 일 삭제 후 선택 그룹 안내·일반 빈 상태가 함께 표시됨(CH02 회귀).

### 미실행·잔여 사항 및 재인계

- 이번 변경은 분류 추가 후 상태 갱신, 그룹 안내 및 회귀 검사로 제한했다. Firebase 규칙·설정·repository 쓰기·의존성·완료 체크 동작은 수정하지 않았으며 Emulator 전체 및 기존 원격 시나리오 전체 재실행은 하지 않았다. 해당 범위는 v1.0 개발·독립 검증 근거를 유지하고 이번 결과와 구분한다.
- 실제 외부 서비스 장애를 일으키지 않았다. 실제 Firebase 생성 이후 클라이언트에 반환할 조회 결과만 테스트에서 실패시켰다.
- 최종 회귀 검사의 테스트 할 일은 삭제를 확인했다. 별도 익명 테스트 계정과 기본·사용자 분류는 원격에 남을 수 있다. 기존 사용자 데이터는 변경하지 않았다.
- Vercel 배포와 CH04는 미진행. commit/push 담당·시점 미정으로 실행하지 않았다. 기존 번들 크기 경고와 v1.0의 기타 미실행 한계는 남아 있다.
- 검증 담당·PM 재인계: 본 보고서 v1.1과 동일 main/HEAD 위 수정본을 대상으로 CH03_REVIEW.md에 두 결함의 해소 여부와 근거를 기록한다. PM에 검증 대기 전환을 제안하며 독립 검증 PASS 및 사용자 완료 승인을 대신하지 않는다. 별도 담당 대화 연결은 확인되지 않아 본 문서와 최종 응답으로 인계한다. 인계 후 대상 코드 변경을 중단한다.

이번 변경 파일:

- src/hooks/useTasks.jsx
- src/pages/Pages.jsx
- tests/ch03-rework-check.mjs (신규)
- docs/chapters/CH03_DEV_REPORT.md (본 v1.1 추가)

아래 해시는 v1.0 인계 목록의 해당 파일 해시를 대체하며, 그 외 17개 파일은 v1.0 해시를 유지한다.
- src/hooks/useTasks.jsx: b23a5a0c3ef601a84d8b1af00bc55e885dc98f7a6257b1607738eb4d227ee77a
- src/pages/Pages.jsx: 5c3f7bdccae80755b72c23a096ac110de64ea51185b7054db73cfff9a46735d7
- tests/ch03-rework-check.mjs: 969eca6cf7a708bd130f95a75a5c2f4fbef0b16583a3933e01f54a93d3eadf92
