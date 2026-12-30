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

최신 앱 소스는 GitHub `main`의 커밋 `514606c`에 반영되어 있다. CH04 독립 검증에서 이 커밋의 로컬 빌드와 공개 앱의 JavaScript 번들 해시가 일치했다. 최초 배포 인계 목록에서는 `src/components/UI.jsx`의 원본 파일 해시 차이 1건이 확인됐다. [CH04 독립 검증 보고서](docs/chapters/CH04_REVIEW.md)

## 데이터와 기능

`/`는 기본 미완료 목록 `/tasks`로 이동한다. `/dashboard`, `/tasks/new`, `/tasks/:taskId`, `/tasks/:taskId/edit`를 제공한다. 화면 진입 시 서버 데이터를 조회하며 저장 후 이동한 화면에서 다시 조회한다. 실시간 구독은 사용하지 않는다.

앱은 로그인 화면 없이 익명 사용자로 시작하며 UID별 `/users/{uid}/tasks`, `/users/{uid}/categories` 경로를 사용한다. 기본 분류는 고정 ID와 트랜잭션으로 준비한다. 사용자 분류는 등록·수정 폼에서 추가할 수 있고 NFKC·공백·대소문자 정규화로 중복을 차단한다. 분류 수정·삭제는 제공하지 않는다.

완료 체크는 즉시 표시되고 저장 중 중복 조작을 막는다. 쓰기 실패 시 이전 상태를 복원한다. 저장은 성공했으나 재조회만 실패하면 저장된 값을 유지하고 안내한다. CH02의 더미 조회·저장 실패 제어는 실제 앱에서 제거했다.

데이터는 다른 브라우저·시크릿 창·기기에 공유되지 않는다. 같은 브라우저에서 인증 정보가 유지되는 동안 새로고침 후에도 이어서 사용할 수 있다. 브라우저 인증 정보가 사라지면 기존 데이터에 다시 접근할 수 없다. 계정 복구와 기기 간 동기화는 제공하지 않는다.

## React 구현 설명

### 컴포넌트, props와 state

화면은 데이터를 읽고 어떤 항목을 표시할지 정한다. `TaskCard`는 할 일 한 건을 표시하고 클릭을 알리며, `StatusFilter`는 필터 버튼을 표시하고 선택을 알린다. 등록과 수정은 같은 `Form`을 공유해 필드와 검증을 한곳에서 관리한다. [화면 코드](src/pages/Pages.jsx) · [공통 UI](src/components/UI.jsx)

| 값 | 어디에 있고 어떻게 전달되나 |
|---|---|
| 공유 state | `TaskProvider`가 할 일, 분류, 로딩·오류, 저장 중인 항목을 관리한다. 목록·대시보드·상세·폼이 `useTasks()`로 읽는다. |
| 화면 state | `TaskListView`가 `filter`를 관리한다. `Form`은 `values`, `busy`, `error`를 갖는다. 이 값은 해당 화면이나 폼에서 필요하다. |
| props | 부모가 `StatusFilter`에 `value={filter}`와 `onChange={setFilter}`를 전달한다. `TaskCard`에는 `task`, `pending`, `onToggle`을 전달한다. 자식은 값을 표시하고 이벤트가 생기면 콜백으로 부모에 알린다. |

필터 결과인 `visible`은 `tasks`와 `filter`에서 렌더링할 때 계산한다. 완료 상태가 바뀌면 같은 원본에서 새 목록을 계산할 수 있다. [공유 상태](src/hooks/useTasks.jsx) · [목록과 폼](src/pages/Pages.jsx)

### useEffect의 실행 시점과 조회

| Effect | 언제 실행되나 | 무엇을 하나 |
|---|---|---|
| 인증 `[retry]` | Provider가 처음 화면에 반영된 뒤, 또는 재시도 값이 바뀐 뒤 | 익명 인증 상태를 구독한다. 사용자가 준비되면 해당 UID의 저장소를 만든다. Effect 재실행 또는 제거 시 이전 구독을 해제한다. |
| 조회 `[user, pathname, retry]` | 처음 실행되지만 `user`가 없으면 조회를 건너뛴다. 이후 사용자, 경로, 재시도 값이 바뀌면 실행된다. | 로딩을 표시하고 분류와 할 일 데이터를 조회한다. 상세·수정 경로에서는 URL의 ID로 한 건을 읽는다. 경로가 바뀌면 이전 Effect의 응답이 화면에 반영되지 않게 한다. |
| 목록 `[target]` | 목록 마운트 또는 주소의 날짜 그룹 값 변경 뒤 | 필터를 미완료로 되돌리고 선택 그룹으로 스크롤한다. 이 Effect에는 데이터 요청이 없다. |

상태 필터 클릭에는 Firestore 조회가 없다. 등록·수정의 쓰기는 폼의 제출 이벤트에서 시작하고, 성공 후 이동한 경로에서 조회 Effect가 실행된다. [인증과 조회 Effect](src/hooks/useTasks.jsx:20) · [그룹 Effect](src/pages/Pages.jsx:19)

### 라우팅에서 화면 갱신까지

1. 상세 화면에서 **수정**을 누르면 `/tasks/:taskId/edit`가 열리고 라우터가 `TaskForm`을 표시한다.
2. Provider가 경로의 ID로 할 일을 조회한다. `TaskForm`은 `useParams()`로 같은 ID를 읽고 조회된 할 일을 `Form`에 전달한다. 폼은 기존 값으로 `values`를 채운다.
3. 입력하면 `onChange`가 `values`를 갱신해 입력과 오류 안내가 다시 표시된다. **저장**을 누르면 `onSubmit`이 입력을 검사하고, 요청 중 `busy`가 저장 버튼을 비활성화한다.
4. 성공하면 상세 화면으로 이동한다. 새 경로의 조회가 끝나면 상세에 저장한 값이 보인다. 실패하면 현재 폼과 입력을 유지하며 오류를 표시하고, 진행 상태를 해제해 재시도할 수 있게 한다.

| 사용자 이벤트 | 바뀌는 상태와 화면 |
|---|---|
| 완료 필터 클릭 | `filter`가 `완료`가 되고 목록에는 완료 항목만 남는다. |
| 카드 완료 체크 | 해당 할 일의 `isCompleted`를 즉시 바꿔 미완료 목록에서 숨긴다. 원격 쓰기에 실패하면 이전 상태와 행을 복원하고 오류를 표시한다. |
| 폼 저장 | `busy`가 켜져 진행 상태가 표시된다. 성공하면 이동 후 새 데이터가 보이고 실패하면 오류와 현재 입력이 남는다. |

[라우트](src/main.jsx) · [수정 폼과 화면 이동](src/pages/Pages.jsx:71)

## Firebase 선택과 연동에서 배운 점

과제의 저장소 선택지 중 Firebase를 택한 이유는 기존 Firebase 사용 경험을 활용하고, 무료 사용 범위에서 로그인 화면 없이 원격 CRUD를 제공하기 위해서다. 익명 인증으로 UID를 얻고 Firestore 규칙에서 해당 UID 경로만 허용했다. 같은 브라우저에서 이어 쓸 수 있지만 인증 정보가 사라지면 그 익명 공간을 앱에서 복구할 수 없다. [기획서의 인증 결정](01_PLAN.md)

연동 중에는 **분류 생성은 성공하고 직후 목록 조회만 실패하는 경우**가 있었다. 두 요청을 같은 실패로 처리하면 사용자가 같은 이름으로 다시 저장해도 중복 오류만 만나 새 분류를 선택할 수 없었다. 생성 성공 시 반환된 ID와 표시 이름을 폼에서 바로 사용할 수 있게 반영하고, 목록 갱신 실패는 별도로 안내했다. 재검증에서 등록·수정 폼 모두 새 분류를 선택했고, 원격 문서는 한 건으로 유지됐다. [문제와 해결 근거](docs/chapters/CH03_REVIEW.md)

## 검사

- `npm.cmd test`: 날짜·폼·분류 정규화 및 빈 그룹 렌더링 회귀 검사.
- `npm.cmd run build`: 프로덕션 빌드.
- Java 21과 Firebase CLI가 준비된 환경에서 `firebase.cmd emulators:exec --only firestore --project demo-aa1-2 "npm.cmd run test:rules"`: 소유자 접근 규칙·트랜잭션·CRUD 검사. 실제 프로젝트를 사용하지 않는다.
- 로컬 개발 서버 및 Chrome 설치 후 `node tests/ch03-browser-check.mjs --remote`: 실제 Firebase 익명 공간에 테스트 데이터를 생성하여 브라우저 기능 확인.
- `node tests/ch03-failure-check.mjs --remote`: 별도 브라우저에서 로컬 데이터 계층 실패를 주입해 저장·삭제·체크·조회 실패 복구 확인. 성공 요청은 실제 Firebase를 사용하며 원격 보안 규칙은 변경하지 않는다.
- 공개 배포 확인(PowerShell): `$env:CH04_TEST_URL='https://aa1-2.vercel.app'` 설정 후 `node tests/ch04-public-check.mjs --remote`. Vercel 로그인 없는 Chrome 임시 프로필에서 다섯 경로 직접 접근·새로고침 및 원격 CRUD를 확인한다.

배포는 `vercel.json`의 Vite 빌드와 SPA rewrite를 사용한다. Vercel 프로젝트는 `yong05610-6193/aa1-2`이며 Firebase 설정 4개를 Production 환경변수로 별도 등록했다. `VITE_` 변수는 클라이언트에 포함되는 Firebase 웹 앱 공개 설정이다. 인증 토큰·서비스 계정 비밀값은 여기에 넣지 않는다. 소스 업로드 제외 규칙은 `.vercelignore`로 관리한다.

`--remote` 검사는 익명 테스트 계정과 분류 데이터를 남길 수 있다. 성공한 시나리오에서 생성한 테스트 할 일은 삭제한다. 자동 검사는 별도 개발·검증 보고서와 사용자 최종 승인을 대체하지 않는다.
