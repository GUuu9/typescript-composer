# React·Phaser 프로젝트

기본 GameScene에는 게임 규칙·업무 요청·샘플 자산·저장이 없습니다. 800×600 canvas는 컨테이너에 맞춰 표시합니다. Scene 목록과 필요한 생성자 주입은 frontend/core/scene.registry.ts, 화면 설정은 game.config.ts에서 관리합니다. Scene·Service에는 DI 전체를 전달하지 않습니다.

React UI는 Page·ViewModel·Service·Api로 구성하고 Phaser Scene은 게임 영역을 담당합니다. GameComponent는 React 소유 호스트 안에서 Phaser canvas만 관리합니다. react-common은 Provider·TSX·Vite plugin을 공유하며 DI는 앱에서 한 번 생성합니다.

앱 DI의 필수 초기화가 끝난 뒤 Game을 생성합니다. Scene을 중단하거나 바꿔도 앱 공유 Service는 해제하지 않습니다. 해당 Scene에서 추가한 이벤트·구독은 shutdown/destroy 시 정리합니다. 최소 Scene에는 해제할 업무 자원이 없으므로 빈 수명 메서드를 넣지 않았습니다.

앱 종료·pagehide·HMR에서는 초기화 중 종료도 조정하고 중복 정리를 합칩니다. Game은 pause → 준비 전이면 ready 대기 → 입력 차단·loop 중단 → destroy(true, false) → public headlessStep으로 pending destroy 처리 순서입니다. GameComponent 해제는 공유 Service를 해제하지 않습니다. 앱 종료는 React unmount → 모든 Game 해제 대기 → 공유 Service 역순 해제 순서입니다. 마지막 처리는 frame을 기다리지 않아 숨겨진 페이지에서도 진행합니다. HMR은 이전 정리 완료 후 새 Game을 만들고 canvas를 다시 확보합니다. BFCache로 복원된 페이지는 새 앱으로 로드합니다. Phaser 준비 이벤트가 발생하지 않는 엔진 부트 실패에는 별도 강제 만료를 제공하지 않습니다.

web-phaser: npm run dev는 Vite 개발, npm start는 dist/frontend 로컬 preview입니다. preview는 운영 서버가 아닙니다. HTTP를 선택한 경우만 HttpApi를 등록하며 PUBLIC_API_BASE_URL을 .env에 작성합니다. 브라우저에는 이 공개 값만 전달하고 Scene은 임의 요청하지 않습니다.

electron-phaser: npm run setup:electron으로 실행 파일을 내려받은 뒤 npm start 또는 npm run dev를 사용합니다. Main/preload/frontend는 로컬 빌드 결과를 사용하고 dev는 성공한 빌드만 기존 앱 종료 후 교체합니다. IPC는 필수이며 등록한 이름 있는 preload 메서드만 사용합니다. Main의 HTTP는 별도 선택입니다. 창·발신자·sandbox·CSP 규칙을 완화하지 않습니다. 자세한 내용은 docs/electron.md를 따릅니다.

npm run check·npm test·npm run build는 선택한 영역 전체를 대상으로 하며 :frontend 명령은 frontend만 대상으로 합니다. 일반 Node 테스트에서 Phaser DOM/WebGL·Electron Main을 실행하지 않고 수명 순서를 작은 대역으로 검사합니다. 실제 canvas·WebGL·GUI와 구분합니다.

Phaser 4.2.1의 배포 타입 선언에는 TypeScript 7에서 오류가 발생하는 선언이 있어 Phaser의 tsconfig.frontend.json에만 skipLibCheck=true를 설정합니다. 앱 소스·테스트의 strict 검사는 유지하지만 .d.ts 내부 검사는 생략됩니다. React 단독 구성에는 적용하지 않지만 Phaser 결합 구성의 React 소스도 같은 프로젝트 안에서 검사합니다. 버전을 올릴 때 해당 선언 오류가 수정되면 이 옵션을 제거해 다시 검사합니다.

실제 화면 검증은 별도 터미널에서 dev를 실행해 다음을 확인합니다: 빈 canvas 표시와 창 크기 변경 → Scene 수정 후 canvas 하나만 유지 → Service 초기화 실패 시 게임 미시작 → Electron에서는 성공 빌드 후 재시작과 빌드 실패 시 기존 창 유지 → Ctrl+C·창 닫기 후 종료. 에이전트의 타입·빌드 검사만으로 화면 실행 성공을 기록하지 않습니다.

정확한 사용자 검증 경로·명령·기대 결과는 docs/validation/phaserValidation.md를 따릅니다.

## React·Phaser 화면 요소와 파일 명명

기능 폴더·파일 기본명·함수·변수는 camelCase, 클래스·인터페이스·React 컴포넌트는 PascalCase, 파일 역할 접미사는 소문자입니다. `src/frontend/components/game/game.component.tsx`와 `game.component.css`는 React 게임 호스트, `src/frontend/scenes/game/game.scene.ts`는 Phaser 게임 화면입니다. 새 React UI를 만들 때는 기능 폴더에서 필요에 따라 `*.page.tsx`·`*.page.css`·`*.viewmodel.ts`·`*.model.ts`를 사용합니다. 서비스와 API는 각각 `services/<feature>/`의 `*.service.ts`와 `apis/`의 실제 구현을 확인합니다.

별도 State 파일에는 같은 화면 폴더의 `*.state.ts`를 사용합니다. 예를 들어 `game.scene.ts`와 같은 폴더에 `game.state.ts`를 두고 `GameState`를 선언합니다.

화면별로 파일 경로·식별자·역할·호출자와 **State**를 기록합니다. 선택 탭·로딩·오류·수신값 등 React UI 상태와 Scene이 소유한 게임 상태의 선언 위치·초기값·갱신 계기·표시 위치·취소/해제를 확인합니다. 같은 파일에 여러 요소가 있으면 식별자를 각각 기록합니다. Electron IPC를 연결하는 기능은 Renderer 공개 호출·Main 처리와 응답의 State 반영을 함께 확인합니다.

## React State와 Scene 상태의 경계

React 화면 State·ViewModel·Model의 책임과 렌더링 갱신 원칙은 docs/frontend.md를 따릅니다. `*.state.ts`는 타입·초기값 정의 위치이며 그 파일 자체가 상태 소유자나 전역 저장소가 되지는 않습니다.

React UI 상태는 해당 ViewModel 또는 React가, 게임 실행 상태는 해당 Scene이나 명시적으로 선택한 게임 Service가 소유합니다. 같은 값을 양쪽에서 독립적으로 갱신하지 않습니다. UI에 게임 값을 표시할 때는 원본 상태 소유자를 정하고 필요한 값의 스냅샷·명시적 이벤트/구독으로 전달합니다. React 렌더링과 Scene update 루프를 직접 결합하지 않으며 기본 전역 이벤트 버스를 추가하지 않습니다.

Game 호스트·Scene 재생성과 종료에서는 이전 구독을 해제하고 이전 인스턴스의 늦은 갱신이 새 UI에 반영되지 않게 합니다. 화면별 문서에 상태 소유자·전달 방향·갱신 계기·구독 해제 위치를 기록합니다.
