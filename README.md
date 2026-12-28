# AI 도구 큐레이션

Notion을 CMS로 활용해 AI 도구를 모으고 카테고리별로 찾아보는 웹 프로젝트입니다. 비개발자도 Notion에서 콘텐츠를 관리할 수 있게 하는 것이 목표입니다.

> **현재 상태:** 기획 단계입니다. 저장소에는 스타터 킷(작업 관리 대시보드)이 있고, AI 도구 목록(`/tools`)과 Notion 연동은 아직 구현 전입니다.

## 계획한 기능

- Notion에서 공개 표시한 도구를 평점 순으로 표시
- 카테고리 필터
- 도구 공식 사이트 바로가기

자세한 내용은 [PRD](docs/PRD.md)를 참고하세요.

## 기반 스택

Next.js 16 · React 19 · Tailwind CSS 4 · shadcn/ui(Base UI) · Drizzle ORM · Zod 4 · Vitest · Playwright

## 시작하기

```bash
npm install
npm run dev
```

http://localhost:3000 에서 확인합니다. DB 설치는 필요 없습니다.
`DATABASE_URL`이 없으면 내장 PostgreSQL(PGlite)을 `.data/pglite`에 만들고 자동으로 마이그레이션합니다.

## 외부 PostgreSQL 사용

`.env.example`을 `.env.local`로 복사해 `DATABASE_URL`을 채운 뒤 실행합니다.

```bash
npm run db:migrate
```

PGlite는 한 프로세스에서만 쓸 수 있고 서버 디스크에 저장되므로, 배포할 때는 외부 PostgreSQL을 사용하세요.

## 명령어

| 명령 | 설명 |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | 타입 검사 |
| `npm test` | Service, API 테스트 |
| `npm run build` | 프로덕션 빌드 |
| `npm run test:e2e` | 브라우저 테스트 (`build` 후 실행) |
| `npm run db:generate` | 스키마 변경 후 마이그레이션 생성 |

E2E 테스트를 처음 실행하기 전에 `npx playwright install chromium`을 한 번 실행합니다.

## 구조

```
src/
  app/            # 페이지, Route Handler (Controller)
  components/     # layout, tasks, ui(shadcn)
  server/
    services/     # 비즈니스 로직, 트랜잭션
    repositories/ # DB 접근
    dto/          # Zod 스키마와 타입
    db/           # 스키마, 연결
    http/         # 공통 응답, 에러 처리
    container.ts  # 의존성 조립
drizzle/          # 마이그레이션
tests/            # 단위·통합·E2E 테스트
```

## API

| 메서드 | 경로 | 본문 |
|---|---|---|
| GET | `/api/tasks` | |
| POST | `/api/tasks` | `{ "title": "..." }` |
| PATCH | `/api/tasks/:id` | `{ "title"?: "...", "done"?: true }` |
| DELETE | `/api/tasks/:id` | |

```json
{ "success": true, "data": {} }
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "..." } }
```

## 주의

- 로그인과 권한 검사가 없습니다. 공개 배포 전에 추가하세요.
- TypeScript는 6.0, ESLint는 9를 사용합니다. `eslint-config-next` 16.5가 상위 버전을 아직 지원하지 않습니다.

## 새 기능 추가 순서

`db/schema.ts` → `db:generate` → Repository → DTO → Service → Route Handler → 화면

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
