# 마감 노트 · AA1-2

React / Vite / React Router / JavaScript / CSS Modules / Firebase Anonymous Auth / Cloud Firestore.

## 로컬 실행

1. `npm.cmd install`
2. `.env.example`을 `.env.local`로 복사하고 승인된 Firebase 웹 앱 설정을 입력한다. 설정값과 서비스 계정 비밀값을 Git에 추가하지 않는다.
3. Firebase Console에서 익명 인증을 활성화하고 Firestore Standard의 `(default)` 데이터베이스를 생성한다.
4. 해당 프로젝트에 `firebase.cmd deploy --only firestore:rules --project <프로젝트ID>`로 저장소 규칙을 적용한다.
5. `npm.cmd run dev` → http://127.0.0.1:5173

Firebase 연결 대상은 `aa1-2-bc2ea`다. 로컬 설정은 Git 제외 파일에 있다.

공개 앱: https://aa1-2.vercel.app

GitHub: https://github.com/yong05610/AA1-2

현재 공개 앱은 CH03 재검증을 통과한 로컬 미커밋 작업본을 Vercel CLI로 배포했다. 최신 앱 소스의 commit/push는 담당과 시점 확정 전이므로 GitHub 원격에 아직 반영하지 않았다. 최종 제출 전 원격 소스와 배포본의 일치 확인이 필요하다.

## 데이터와 기능

`/`는 기본 미완료 목록 `/tasks`로 이동한다. `/dashboard`, `/tasks/new`, `/tasks/:taskId`, `/tasks/:taskId/edit`를 제공한다. 화면 진입 시 서버 데이터를 조회하며 저장 후 이동한 화면에서 다시 조회한다. 실시간 구독은 사용하지 않는다.

앱은 로그인 화면 없이 익명 사용자로 시작하며 UID별 `/users/{uid}/tasks`, `/users/{uid}/categories` 경로를 사용한다. 기본 분류는 고정 ID와 트랜잭션으로 준비한다. 사용자 분류는 등록·수정 폼에서 추가할 수 있고 NFKC·공백·대소문자 정규화로 중복을 차단한다. 분류 수정·삭제는 제공하지 않는다.

완료 체크는 즉시 표시되고 저장 중 중복 조작을 막는다. 쓰기 실패 시 이전 상태를 복원한다. 저장은 성공했으나 재조회만 실패하면 저장된 값을 유지하고 안내한다. CH02의 더미 조회·저장 실패 제어는 실제 앱에서 제거했다.

데이터는 다른 브라우저·시크릿 창·기기에 공유되지 않는다. 같은 브라우저에서 인증 정보가 유지되는 동안 새로고침 후에도 이어서 사용할 수 있다. 브라우저 인증 정보가 사라지면 기존 데이터에 다시 접근할 수 없다. 계정 복구와 기기 간 동기화는 제공하지 않는다.

## 검사

- `npm.cmd test`: 날짜·폼·분류 정규화 및 빈 그룹 렌더링 회귀 검사.
- `npm.cmd run build`: 프로덕션 빌드.
- Java 21과 Firebase CLI가 준비된 환경에서 `firebase.cmd emulators:exec --only firestore --project demo-aa1-2 "npm.cmd run test:rules"`: 소유자 접근 규칙·트랜잭션·CRUD 검사. 실제 프로젝트를 사용하지 않는다.
- 로컬 개발 서버 및 Chrome 설치 후 `node tests/ch03-browser-check.mjs --remote`: 실제 Firebase 익명 공간에 테스트 데이터를 생성하여 브라우저 기능 확인.
- `node tests/ch03-failure-check.mjs --remote`: 별도 브라우저에서 로컬 데이터 계층 실패를 주입해 저장·삭제·체크·조회 실패 복구 확인. 성공 요청은 실제 Firebase를 사용하며 원격 보안 규칙은 변경하지 않는다.
- 공개 배포 확인(PowerShell): `$env:CH04_TEST_URL='https://aa1-2.vercel.app'` 설정 후 `node tests/ch04-public-check.mjs --remote`. Vercel 로그인 없는 Chrome 임시 프로필에서 다섯 경로 직접 접근·새로고침 및 원격 CRUD를 확인한다.

배포는 `vercel.json`의 Vite 빌드와 SPA rewrite를 사용한다. Vercel 프로젝트는 `yong05610-6193/aa1-2`이며 Firebase 설정 4개를 Production 환경변수로 별도 등록했다. `VITE_` 변수는 클라이언트에 포함되는 Firebase 웹 앱 공개 설정이다. 인증 토큰·서비스 계정 비밀값은 여기에 넣지 않는다. 소스 업로드 제외 규칙은 `.vercelignore`로 관리한다.

`--remote` 검사는 익명 테스트 계정과 분류 데이터를 남길 수 있다. 성공한 시나리오에서 생성한 테스트 할 일은 삭제한다. 자동 검사는 별도 개발·검증 보고서와 사용자 최종 승인을 대체하지 않는다.
