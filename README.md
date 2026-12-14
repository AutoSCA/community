# AutoSCA Community

React와 TypeScript 기반 트렌딩 보고서 프론트엔드입니다. 목록, 보고서와 좋아요는 community-lambda API를 사용하며 기존 AutoSCA 세션을 공유합니다.

```sh
npm install
cp .env.example .env.local
npm run dev
npx tsc --noEmit
npm run build
```

환경변수의 API 주소와 로그인 URL을 배포 환경에 맞게 설정하세요. SPA 호스팅은 직접 접근 경로를 `index.html`로 연결해야 합니다. 세션과 API 규격 및 서버 공개 조회 조건은 [통합 가이드](docs/api.md)를 참고하세요.
