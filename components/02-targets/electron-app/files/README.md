# Electron application

`npm run verify`는 설치·check/test/build를 실행합니다. Electron 실행 파일은 별도 `npm run setup:electron`으로 내려받습니다. 이후 `npm start`로 빌드 결과를 실행하거나 `npm run dev`로 변경 감시·성공 빌드 후 재시작합니다.

개발 화면도 로컬 산출물입니다. 빌드 실패 시 기존 앱을 보존합니다. IPC가 선택되어도 기본 업무 경로는 없으며 renderer의 Node 접근·임의 채널 호출은 허용하지 않습니다. 실제 .env는 저장하지 않습니다.

GUI·재시작·Ctrl+C 검증은 실제 Electron 환경에서 별도로 수행해야 합니다.

## 설치 파일 만들기

생성 앱 루트에서 `npm run package`로 현재 운영체제용 설치 파일을 만듭니다. Windows x64용은 `npm run package:win`, Mac arm64·x64용은 macOS에서 `npm run package:mac`을 사용합니다. [준비 사항과 출력 경로](docs/electron.md#package)를 확인하세요.

## 관리 파일 수정 주의

<!-- 기능 추가 시 .composer/state.json·진단·lock·산출물을 임의 편집하지 않습니다. 사용자 DI·업무 소스는 직접 수정합니다. -->

직접 수정하지 않는 관리 기록과 수정 가능한 파일의 구분은 [관리 파일 안내](docs/managedFiles.md)를 따릅니다.

파일별 책임과 기능 연결 흐름은 [백엔드 구조](docs/backend.md)와 [프런트엔드 구조](docs/frontend.md)에서 확인합니다.
