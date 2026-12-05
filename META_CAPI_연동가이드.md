# 상주자이르네 메타 픽셀 + 전환 API(CAPI) 1분 세팅 가이드

이 패키지에는 **브라우저 픽셀(`1586863759875067`)**과 **서버 전환 API(`netlify/functions/meta-capi.js`)**가 `event_id` 중복 제거까지 모두 구현되어 있습니다.

## 1. GitHub 업로드 및 배포
압축을 푼 파일(`index.html`, `netlify.toml`, `netlify/functions/meta-capi.js`, `assets/`, `robots.txt`)을 GitHub 저장소에 올리고 Netlify에 배포합니다.

## 2. Netlify 환경변수 2개 입력 (필수)
Netlify 대시보드 → **Project configuration → Environment variables**에서 아래 2개를 추가한 뒤 **Trigger deploy**를 누르세요.

- `META_PIXEL_ID` = `1586863759875067`
- `META_ACCESS_TOKEN` = `(메타 이벤트 관리자에서 발급받은 CAPI 액세스 토큰)`

*(선택: 이벤트 테스트 탭에서 서버 이벤트가 실시간으로 들어오는지 보려면 `META_TEST_EVENT_CODE`에 `TESTxxxxx` 코드를 잠시 넣었다가 확인 후 삭제하세요.)*
