# Development Guidelines

## 1. 프로젝트

- 이름: **Notion CMS Blog**
- 스택: Next.js 16.5 (App Router), React 19, TypeScript 6 (strict), Tailwind CSS 4, shadcn/ui (Base UI), Zod 4, Vitest, Playwright
- 기능 범위의 기준은 `docs/PRD.md`, 작업 순서의 기준은 `docs/ROADMAP.md`이다. 현재 두 문서의 대상은 **AI 도구 큐레이션**(`/tools`)이다.
- **PRD에 없는 블로그 기능(글 목록, 상세 페이지, 본문 렌더링, 댓글 등)을 프로젝트 이름만 보고 추가하지 않는다.** 필요하면 PRD 수정부터 요청한다.
- Notion 연동은 아직 구현 전이다. `tasks` 관련 코드는 스타터 예제이다.

## 2. 구조

| 위치 | 역할 |
|---|---|
| `src/app/` | 페이지, Route Handler (Controller) |
| `src/components/ui/` | shadcn/ui 컴포넌트 |
| `src/components/layout/`, `src/components/<기능>/` | 화면 컴포넌트 |
| `src/server/services/` | 비즈니스 로직, 트랜잭션 |
| `src/server/repositories/` | DB, 외부 API 접근 |
| `src/server/dto/` | Zod 스키마, DTO 타입 |
| `src/server/http/` | API 응답, 에러 |
| `src/server/container.ts` | 의존성 조립 |
| `tests/`, `tests/e2e/` | Vitest, Playwright |

## 3. 코드 규칙

- 들여쓰기 2칸, camelCase. 파일명도 camelCase (`taskService.ts`, `themeToggle.tsx`). `src/components/ui/`와 Next.js 예약 파일명은 예외.
- 식별자는 영어, 주석은 한국어로 비즈니스 로직에만 쓴다.
- `tsconfig.json`의 `strict`를 끄지 않는다. `any`, `@ts-ignore`, `eslint-disable`로 오류를 숨기지 않는다.
- import는 `@/*` 별칭을 사용한다.
- 서비스는 `createXxxService(deps)` 팩토리로 만들고 의존성을 인자로 받는다.

## 4. 계층 규칙

- 호출 방향: Controller → Service → Repository. 페이지와 Route Handler는 `container.ts`의 `getXxxService()`만 호출한다.
- Server Component에서 Service를 직접 호출한다. 화면 조회용 API 라우트를 만들지 않는다.
- 서버 전용 모듈에는 `import "server-only"`를 넣는다. 클라이언트 컴포넌트는 서버 코드를 `import type`으로만 가져온다.
- 외부 데이터(요청 본문, Notion 응답)는 Zod로 검증한 뒤 DTO로 반환한다.
- API 라우트는 `handle`, `ok`, `readJson` (`@/server/http/response`)과 `AppError` (`@/server/http/errors`)를 사용한다.
- DB 쓰기가 여러 개면 하나의 트랜잭션으로 묶는다. 읽기 전용 Notion 조회에는 트랜잭션을 만들지 않는다.

| O | X |
|---|---|
| `(await getTaskService()).list()` | 페이지에서 `db.select()` 또는 Notion `Client` 호출 |
| `handle(async () => ok(data))` | `Response.json(data)` 직접 반환 |

## 5. Notion 규칙

- `@notionhq/client` 5.x를 설치해 사용한다. `Client` 생성 시 `notionVersion: "2026-12-01"`을 지정한다.
- database ID가 아니라 **data source ID**로 조회한다.
- `filter_properties`에 PRD 4장의 필드를 모두 전달한다. 생략하면 제목만 반환된다.
- `공개` 필터는 Notion 조회 조건에 넣고, `has_more`가 있으면 이어서 조회한다.
- 잘못된 항목은 제외하고 서버 로그에 남긴다. 항목 하나 때문에 화면 전체를 실패시키지 않는다.
- `http`, `https`가 아닌 URL은 링크로 만들지 않는다.
- 토큰에 `NEXT_PUBLIC_` 접두사를 붙이지 않는다.
- `/tools`는 `revalidate = 300`을 사용한다. `cacheComponents`는 켜지 않는다.

## 6. 라이브러리 규칙

- **Next.js API를 쓰기 전에 `node_modules/next/dist/docs/`의 해당 문서를 읽는다.**
- UI는 `src/components/ui/`를 재사용한다. 없으면 `npx shadcn add <이름>`으로 추가한다. 스타일은 `base-nova`(Base UI)이므로 Radix 전용 API(`asChild` 등)를 쓰지 않는다. 링크 버튼은 `buttonVariants()`를 `Link`에 적용한다.
- 클래스 병합은 `cn` (`@/lib/utils`), 아이콘은 `lucide-react`를 사용한다.
- Tailwind 4 설정은 `src/app/globals.css`에 둔다. `tailwind.config.*`를 만들지 않는다.
- TypeScript 6, ESLint 9를 상위 메이저로 올리지 않는다 (`eslint-config-next` 16.5 미지원).

## 7. 함께 수정할 파일

| 변경 | 함께 수정 |
|---|---|
| 환경 변수 추가 | `.env.example`, `README.md` |
| Notion 필드 변경 | `docs/PRD.md`, DTO, Repository의 `filter_properties`, 테스트 |
| DB 스키마 변경 | `src/server/db/schema.ts` → `npm run db:generate` → `drizzle/` 커밋 |
| Service, Repository 추가 | `src/server/container.ts`, `tests/` |
| 명령어, 구조, API 변경 | `README.md` |
| 로드맵 작업 완료 | `docs/ROADMAP.md` 체크박스 |
| `tasks` 예제 제거 | `/dashboard`, `/api/tasks`, `src/components/tasks/`, Task 서버 코드, DB 설정, `tests/`, `README.md`, `.claude/`의 참조 |

## 8. 작업 흐름

1. 조사: 관련 코드와 문서를 읽는다.
2. 계획: 변경 파일과 방식을 제시하고 승인받는다.
3. 테스트: `tests/`에 먼저 작성한다.
4. 구현한다.
5. 검증: `npm run lint` → `npm run typecheck` → `npm test` → `npm run build` → `npm run test:e2e`
6. 커밋: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:` + 한국어 메시지

- 단위 테스트는 실제 Notion을 호출하지 않는다. 가짜 Repository를 주입한다.
- DB 테스트는 `memory://` PGlite를 사용한다.

## 9. 판단 기준

| 상황 | 행동 |
|---|---|
| 문서와 코드가 다름 | 현재 상태는 코드, 목표는 PRD를 기준으로 하고 차이를 보고 |
| PRD와 ROADMAP이 다름 | PRD 우선 |
| 학습 지식과 Next.js 동작이 다름 | `node_modules/next/dist/docs/` 우선 |
| `/new-feature` 절차에 DB 단계가 있으나 Notion 기능임 | `schema.ts`, `db:generate`, `src/app/api/` 단계는 생략 |
| MVP 범위 밖 요청이 아닌데 개선점을 발견 | 구현하지 말고 제안만 |

## 10. 금지

- `.env*` 직접 수정 (`.env.example` 제외). 값이 필요하면 사용자에게 작성을 요청한다.
- 비밀 값, `.data/` 커밋
- 테스트 삭제, 건너뛰기, 기대값 완화
- 강제 push, 요청 없는 push
- `AGENTS.md`의 Next.js 자동 생성 블록 삭제
