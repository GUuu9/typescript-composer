# Backend 구조와 실행 계약

`src/backend/index.ts`는 Node 또는 Electron Main의 진입점입니다. `src/backend/core/di.ts`는 필요한 객체의 조립·주입과 수명을 관리합니다. 아래 경로는 `src/backend/` 기준입니다. 기능별 경로·공개 식별자·호출자와 실제 데이터 소유 위치를 기록합니다.

| 요소 | 위치·파일명 | 역할 |
| :--- | :--- | :--- |
| 진입·DI·수명 | `index.ts`, `core/di.ts`, `core/lifecycle/`·`core/security/` | 시작·초기화·종료와 자원 정리, 신뢰 경계 검증 |
| Communication | `communications/<protocol>/` | 연결·수신·응답·구독과 종료. 파일명은 프로토콜 계약을 따름 |
| Bridge | `bridge/<feature>/`의 `*.http.bridge.ts`·`*.ipc.bridge.ts` 등 | 외부 입력 검증·Usecase 호출·공개 응답 변환 |
| Usecase | `usecases/<feature>/`의 `*.usecase.ts` | 업무 순서와 정책 |
| Service | `services/<feature>/`의 `*.service.ts` | 공유 기능·외부 I/O |
| Repository | `repository/<feature>/`의 `*.repository.ts` | 데이터 조회·저장 |
| Model·Config·Util | Model은 소유 기능 옆. `config/`의 `*.config.ts`·공개 JSON, `utils/`의 `*.util.ts` | 내부 데이터 구조·실행 설정·순수 계산 |

파일 기본명·기능 폴더·함수·변수는 camelCase, 클래스·인터페이스는 PascalCase, 역할 접미사는 소문자입니다. 호출 흐름은 Communication → Bridge → Usecase → 필요한 Service·Repository입니다. DI에서 Bridge를 연결하며 기능에 쓰이는 계층만 추가합니다. 공개 응답에는 내부 경로·스택·비밀값을 넣지 않습니다.

## HTTP·IPC 연결

- HTTP 통합 구성은 웹 프런트엔드의 Api 호출부터 HTTP 수신·Bridge까지 메서드와 경로를 대응시킵니다. `src/backend/bridge/web/web.http.bridge.ts`는 통합 제공용 Bridge입니다. 추가 업무 API는 별도 기능에 배치합니다.
- Electron은 Renderer Api → `src/preload/index.ts`의 공개 `desktopApi` → Main IPC 수신부·Bridge 순으로 추적합니다. 초기 경로 목록은 `src/shared/ipcRoutes.manifest.ts`, 공개 타입은 `src/shared/ipc.contract.ts`에서 확인합니다. 추가 기능별 preload 파일이 있으면 `*.preload.ts`의 공개 메서드·채널도 대응시킵니다.
- 요청·응답을 공유하는 `src/shared/`의 `*.contract.ts`와 필요한 `*.validation.ts`를 기록합니다. 타입 import와 실행 시점 HTTP·IPC 호출을 구분합니다. 정상·오류 응답, 실행 시점 검증, 공개 오류 변환, 화면 State 반영을 실제 경로로 확인합니다.
