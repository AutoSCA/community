# API 및 세션 통합

기본 API 주소는 `https://api.autosca.cloud`이며 `.env.example`의 환경변수로 변경할 수 있다. 프론트엔드는 모든 요청에 `credentials: include`를 사용한다. HttpOnly `autosca_session` 쿠키와 사용자 ID는 읽거나 저장하지 않는다.

세션 확인은 페이지 진입과 포커스 복귀 시 Community의 목록 API를 `sort=default&limit=1`로 호출해 응답의 `authenticated`를 사용한다. 목록 API가 401을 반환하면 비로그인으로 처리하고, 네트워크 오류는 별도로 표시한다. 로그인은 `https://autosca.cloud/login`으로 이동한다. Community Lambda는 사용자 프로필이나 로그아웃 API를 제공하지 않으므로 해당 기능은 표시하지 않는다.

- `GET /autosca-get-trending-list`: `sort=default|likes`, `limit`, 선택적 `cursor`. `authenticated`, `data`, `pagination.next_cursor`를 사용한다.
- `GET /autosca-get-trending-report?postId=...`: 정규화된 보고서를 반환한다.
- `POST /autosca-post-trending-like`, `DELETE /autosca-delete-trending-like`: JSON 본문 `{ "postId": "..." }`. 기본순에서는 성공 응답으로 해당 항목만 갱신한다. 좋아요순에서는 순위를 반영하기 위해 첫 페이지를 다시 조회한다. 요청 중 중복 클릭을 막는다.

Lambda 코드는 목록과 보고서의 공개 조회를 `TRENDING_PUBLIC_READ=true`로 설정한 경우에만 허용한다. 프론트엔드는 비로그인 조회를 요청하지만 서버가 공개 조회를 허용하지 않으면 401 오류를 표시한다. 좋아요는 항상 유효한 세션과 허용된 Origin이 필요하다. 브라우저의 쿠키 정책, 서버 CORS 및 실제 배포 설정은 통합 환경에서 확인해야 한다.
