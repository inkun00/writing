# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## 글쓰기 앱의 AI 기능

- Vercel 프로젝트의 환경 변수에 **새로 발급한** `UPSTAGE_API_KEY`와 수업용 `WRITING_ACCESS_CODE`를 등록하고 재배포합니다. 두 값 모두 비공개로 저장하고 `VITE_` 접두사를 붙이지 마세요. 수업 코드는 16~128자의 충분히 긴 무작위 값으로 정하세요.
- 코드는 승인한 수업에만 공유하세요. 교실에서 사용하기 전에 학교의 학생 글 처리 기준을 확인하고, 제공자의 사용량 한도/알림 및 필요한 경우 Vercel의 API 요청 제한을 설정하세요. 개인 학생 계정이나 일일 사용량 제한은 이 앱에서 제공하지 않습니다.
- 코드 없이도 기본 낱말을 고르고 직접 문장을 다듬을 수 있습니다. AI를 쓸 경우 입력 문장이 Upstage로 전달됩니다. 수업 코드는 탭의 메모리에만 보관되고, 원고는 기존과 같이 해당 브라우저에 보관됩니다.
- 기존에 공개된 키는 Upstage 콘솔에서 폐기하세요. 현재 소스 수정은 기존 Git 커밋이나 옛 배포물의 키를 지우지 못합니다. 키나 수업 코드를 Git에 넣지 마세요.
- `npm test`는 실제 Upstage 호출 없이 요청 검증과 서버 응답 처리를 확인합니다. 정적 개발 서버 `npm run dev`는 기본 낱말 모드만 제공합니다.
