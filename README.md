# AI 도구 큐레이션

Notion을 CMS로 활용해 AI 도구를 모으고 카테고리별로 찾아보는 웹 프로젝트입니다. 비개발자도 Notion에서 콘텐츠를 관리할 수 있습니다.

## 기능

- Notion에서 `공개`로 표시한 도구를 평점 순으로 표시
- 카테고리 필터, 이름·설명 검색, 평점순·이름순 정렬
- 도구 공식 사이트 바로가기
- 등록한 지 7일이 안 된 도구에 `NEW` 배지
- Notion 수정 사항은 재배포 없이 약 5분 뒤 반영

배포 주소: https://notion-cms-project-swart.vercel.app/tools

자세한 내용은 [PRD](docs/PRD.md)를 참고하세요.

## 시작하기

1. Notion에 데이터베이스를 만듭니다. 속성 이름은 정확히 같아야 합니다.

   | 속성 | 타입 |
   |---|---|
   | 이름 | 제목 |
   | 카테고리 | 선택 (챗봇, 코딩, 이미지, 영상, 생산성) |
   | 설명 | 텍스트 |
   | URL | URL |
   | 평점 | 숫자 (1~5, 선택) |
   | 공개 | 체크박스 |

2. 읽기 권한만 가진 integration을 만들어 데이터베이스에 연결합니다.
3. `.env.example`을 `.env.local`로 복사해 값을 채웁니다. `NOTION_DATA_SOURCE_ID`는 database ID가 아닙니다.
4. 실행합니다.

   ```bash
   npm install
   npm run dev
   ```

   http://localhost:3000/tools 에서 확인합니다.

## 명령어

| 명령 | 설명 |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | 타입 검사 |
| `npm test` | 단위 테스트 |
| `npm run build` | 프로덕션 빌드 (Notion 환경 변수 필요) |
| `npm run test:e2e` | 브라우저 테스트 (고정 데이터를 쓰는 개발 서버 실행) |

E2E 테스트를 처음 실행하기 전에 `npx playwright install chromium`을 한 번 실행합니다.

## 구조

```
src/
  app/            # 페이지 (Controller)
  components/     # layout, tools, ui(shadcn)
  lib/            # 검색, 정렬 등 공용 함수
  server/
    services/     # 비즈니스 로직
    repositories/ # Notion 조회
    dto/          # Zod 스키마와 타입
    notion/       # Client, 환경 변수
    container.ts  # 의존성 조립
tests/            # 단위·E2E 테스트
```

## 배포 (Vercel)

저장소를 Vercel에 연결하고 환경 변수 `NOTION_TOKEN`, `NOTION_DATA_SOURCE_ID`를 등록합니다. 빌드할 때 Notion을 조회하므로 첫 배포 전에 등록해야 합니다.

## 참고

- TypeScript는 6.0, ESLint는 9를 사용합니다. `eslint-config-next` 16.5가 상위 버전을 아직 지원하지 않습니다.

## Claude Code 커맨드

`.claude/skills/`에 정의되어 있습니다.

| 커맨드 | 설명 |
|---|---|
| `/check` | lint, 타입 검사, 테스트, 빌드, E2E 검증 |
| `/new-feature <설명>` | 레이어 구조에 맞춰 계획, 테스트, 구현 |
| `/commit [push]` | 검증 후 커밋 (`push`를 붙이면 원격 반영) |

## Claude Code 서브에이전트

`.claude/agents/`에 정의되어 있습니다.

| 이름 | 설명 |
|---|---|
| `researcher` | 최신 버전, 호환성, 대안 조사 |
| `layer-reviewer` | 아키텍처 규칙 점검 (읽기 전용) |
| `test-writer` | Service, API 테스트 작성 |

## Claude Code 훅

`.claude/settings.json`에 등록되어 있고 `jq`가 필요합니다 (`winget install jqlang.jq`, macOS는 `brew install jq`).

| 훅 | 동작 |
|---|---|
| `guard.sh` | `.env*` 파일 수정 차단, 강제 push 전 확인 |
| `lint.sh` | 수정한 파일 ESLint 검사 |
| `verify.sh` | 응답 종료 전, 코드 변경이 있으면 타입 검사와 테스트 |

`jq`가 없으면 안내 메시지만 나오고 **보호 기능은 동작하지 않습니다.**

## MCP 서버

`.mcp.json`에 등록되어 있습니다. 처음 실행할 때 Claude Code에서 승인합니다.

| 이름 | 용도 |
|---|---|
| `next-devtools` | 실행 중인 개발 서버의 오류, 라우트, 로그 조회 (`npm run dev` 필요) |
| `playwright` | 브라우저 조작과 화면 확인 |
| `shadcn` | 컴포넌트 검색과 설치 |
| `sequential-thinking` | 복잡한 문제의 단계별 분석 |
| `shrimp-task-manager` | 작업 분해와 진행 관리 (데이터는 `%USERPROFILE%\.shrimp-data`에 저장) |

`cmd /c`는 Windows용입니다. macOS, Linux에서는 `command`를 `npx`로 바꾸고 `args`의 `/c`, `npx`를 빼세요.
