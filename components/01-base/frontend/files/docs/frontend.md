# Frontend 구조와 실행 계약

main.tsx는 선택된 DI 객체를 만들고 필요한 initialize를 기다린 뒤 빈 main 요소를 렌더링합니다. 초기화 실패 시 후속 화면 시작을 막고 역순 dispose합니다. HMR·pagehide에서도 해제를 요청하지만 브라우저 종료 시 비동기 저장 완료에 의존하지 않습니다.

| 위치 | 역할·접미사 |
| :--- | :--- |
| core/di | di.ts·diProvider.tsx·수명 계약/관리 |
| scenes/<feature> | *.page.tsx·*.page.css·*.viewmodel.ts·별도 *.state.ts·*.model.ts |
| services/<feature> | 기능 처리·외부 payload 검증. *.service.ts·*.model.ts |
| apis | api.ts 공통 get 계약·선택 http.api.ts·타입 선언 *.d.ts |
| components/<name> | 재사용 UI. *.component.tsx·*.component.css |
| utils·resource | 순수 *.util.ts·정적 자산·필요 시 assets.ts |
| shared | 실행 영역 간 직렬화 계약 *.contract.ts·필요한 *.validation.ts |
| test/frontend·shared·integration | 선택 영역 검사 *.test.ts·필요 시 *.test.tsx |

Page → ViewModel → Service → Api 순서입니다. Page는 입력·렌더링, ViewModel은 상태·중복 방지·취소, Service는 기능 처리·응답 payload 검증, Api는 전송을 담당합니다. 업무 객체는 DI 전체를 참조하지 않고 필요한 의존성을 생성자로 주입받습니다. 기본 생성은 업무 객체를 만들지 않습니다.

Api.get(path, signal)은 /로 시작하는 앱 경로를 base에 더해 GET하고 Promise<unknown>을 반환합니다. 성공 JSON이라도 업무 구조를 보장하지 않으므로 Service에서 검증하세요. 외부 URL·상위 경로·인코딩된 구분자는 path로 받지 않습니다. status·JSON 오류는 실패로 전달하고 AbortSignal은 fetch와 결과 반영을 중단합니다. 서버 업무의 자동 취소를 뜻하지 않습니다. None은 Api 객체를 등록하지 않고 임의 HTTP 호출도 하지 않습니다.

TSX는 Vite로 빌드하며 기본 단위 테스트는 Node가 처리할 수 있는 순수 TypeScript DI·Api를 검사합니다. frontend에서는 backend/Main·파일·Node 통신을 import하지 않습니다. PUBLIC_API_BASE_URL은 공개 값으로 빌드에 고정됩니다. 다른 .env 키나 VITE_ 접두사의 임의 값을 브라우저에 자동 공개하지 않습니다. .env.example는 공유용 양식이며 실행 설정으로 로드하지 않습니다.

사용자 소스·DI는 생성 후 재작성하지 않습니다. 초기 연결은 di.ts 안에서 사용자가 직접 관리합니다. 현재 자동 추가 명령은 제공하지 않습니다. 필요한 observable·ViewModel·Page는 실제 기능 구현 시 추가하고 빈 클래스를 만들지 않습니다.

## 화면 요소와 파일 명명

소스 기능 폴더·파일 기본명·함수·변수는 camelCase, 클래스·인터페이스·React 컴포넌트 식별자는 PascalCase, 파일 역할 접미사는 소문자입니다. Phaser의 게임 영역은 화면 폴더의 `*.scene.ts`가 담당합니다. Api는 선택 구성의 `http.api.ts` 또는 `ipc.api.ts` 같은 실제 구현을 확인합니다.

화면별로 Page·Component·ViewModel·State·Model·Service·Api의 실제 경로·식별자·역할·호출자를 기록합니다. **State는 선택 탭·로딩·오류·수신값 등 현재 화면 상태**입니다. 별도 파일로 분리하면 화면 폴더에 `*.state.ts`를 사용합니다. 예를 들어 `src/frontend/scenes/deviceStatus/deviceStatus.state.ts`에 `DeviceStatusState`를 선언합니다. ViewModel 또는 UI에 함께 선언돼 있어도 State 항목에 위치·초기값·갱신 주체와 계기·표시 위치·취소·구독 해제를 기록합니다. 적용하지 않는 요소는 이유를 적습니다. HTTP 메서드·경로 또는 IPC 공개 메서드·채널과 정상·오류 결과의 상태 반영을 실제 호출에 대응시킵니다.

## State의 책임과 소유

State는 선택 탭·로딩·오류·수신값처럼 현재 화면이 표시할 값입니다. ViewModel은 입력과 비동기 처리 결과에 따라 State를 갱신하고 중복 요청·취소를 조정합니다. Model은 기능 데이터의 구조와 의미를 표현합니다. State는 Page → ViewModel → Service → Api 사이에 추가하는 호출 계층이 아닙니다.

`*.state.ts`는 필요할 때 상태 타입과 초기값 생성 함수를 정의하는 파일입니다. 현재 상태 인스턴스는 해당 화면의 ViewModel 또는 React가 소유합니다. 파일을 분리했다는 이유로 변경 가능한 전역 상태를 만들지 않습니다. 별도 파일·State 클래스·상태 관리 라이브러리를 모든 화면에 강제하지 않습니다.

같은 값은 한 곳에서 관리합니다. ViewModel이 소유하면 Page는 그 값을 읽고 입력을 전달하며, React가 소유하면 ViewModel에 같은 값을 별도로 복제하지 않습니다. ViewModel의 일반 필드 변경만으로 React가 다시 렌더링된다고 가정하지 않습니다. 실제 구현에 맞는 상태 갱신·구독 연결을 명시하고 화면 해제 시 구독을 정리합니다. 특정 observable·라이브러리는 기본 요구사항이 아닙니다.

비동기 처리에서는 시작·성공·실패 시 바뀌는 State를 기록하고, 취소·화면 해제·더 최신 요청 이후 도착한 이전 결과가 현재 화면을 덮어쓰지 않게 합니다. 오류 State에는 사용자 표시 정보를 두고 내부 스택·비밀값을 그대로 전달하지 않습니다. 문서에는 상태 소유자와 렌더링 전달 방식도 함께 기록합니다.
