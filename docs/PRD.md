# PRD: AI 도구 큐레이션

작성일: 2026-12-28

## 1. 프로젝트 개요

| 항목 | 내용 |
|---|---|
| 프로젝트명 | AI 도구 큐레이션 (AI Tool Curation) |
| 목적 | Notion을 CMS로 활용해 쓸 만한 AI 도구를 모으고, 카테고리별로 찾아볼 수 있는 웹 페이지를 제공 |
| CMS 선택 이유 | Notion API를 활용하여 비개발자도 코드 수정이나 배포 없이 콘텐츠 관리 가능 |
| 대상 사용자 | AI 도구를 찾는 방문자, Notion으로 목록을 관리하는 운영자 |
| 목표 개발 시간 | 30분 (Notion 준비 시간 제외) |

## 2. 주요 기능

1. **도구 목록**: Notion에서 `공개`로 표시한 도구를 평점 높은 순으로 카드에 표시
2. **카테고리 필터**: 카테고리를 선택해 해당 도구만 보기 (`전체` 포함)
3. **바로가기**: 카드에서 도구의 공식 사이트를 새 탭으로 열기
4. **검색과 정렬** (MVP 이후 추가): 이름과 설명 검색, 평점순·이름순 정렬
5. **NEW 배지**: Notion에 등록한 지 7일이 안 된 도구에 표시

## 3. 기술 스택

| 구분 | 선택 | 비고 |
|---|---|---|
| Runtime | Node.js 24 | 로컬 24.17.0. Notion SDK는 22 이상 필요 |
| Frontend | Next.js 16.5.3 (App Router), React 19, TypeScript 6 | 현재 저장소 버전 |
| CMS | Notion API `2026-12-01`, `@notionhq/client` 5.x | SDK는 설치 필요 (확인 시점 최신 5.35.2) |
| Styling | Tailwind CSS 4, shadcn/ui (Base UI) | 설치되어 있음 |
| Icons | Lucide React | 설치되어 있음 |
| 검증 | Zod 4, Vitest, Playwright | 설치되어 있음 |

## 4. Notion 데이터베이스 구조

데이터베이스 이름: `AI Tools`

| 필드 | 타입 | 설명 | 필수 |
|---|---|---|---|
| 이름 | Title | 도구 이름 | O |
| 카테고리 | Select | 챗봇, 코딩, 이미지, 영상, 생산성 | O |
| 설명 | Text | 한 줄 소개 | O |
| URL | URL | 공식 사이트 주소 (`https://`) | O |
| 평점 | Number | 1~5. 비어 있으면 목록 뒤에 표시 | X |
| 공개 | Checkbox | 체크한 항목만 웹에 노출 | O |

필수 값이 비었거나 형식이 틀린 항목은 목록에서 제외하고 서버 로그에 남깁니다. 항목 하나의 오류로 전체 화면이 깨지지 않아야 합니다.

## 5. 화면 구성

| 화면 | 경로 | 설명 |
|---|---|---|
| 도구 목록 | `/tools` | 제목, 카테고리 필터, 카드 그리드 (모바일 1열, 태블릿 2열, 데스크톱 3열) |
| 로딩 | `/tools` | 데이터를 불러오는 동안 스켈레톤 표시 |
| 오류 | `/tools` | Notion 조회 실패 시 안내 문구와 다시 시도 버튼 |
| 빈 상태 | `/tools` | 표시할 도구가 없을 때 안내 문구 |

카드에는 이름, 카테고리 배지, 설명, 평점, 바로가기 버튼을 표시합니다. 상세 페이지는 두지 않습니다.

## 6. 구조 및 데이터 흐름

```
Notion → NotionToolRepository → ToolService → /tools 페이지 → 필터 컴포넌트
```

| 계층 | 파일 (예정) | 책임 |
|---|---|---|
| Controller | `src/app/tools/page.tsx` | Service 호출, 화면 렌더링 |
| Service | `src/server/services/toolService.ts` | 정렬, 유효하지 않은 항목 제외 |
| Repository | `src/server/repositories/notionToolRepository.ts` | Notion 조회, 페이지네이션 |
| DTO | `src/server/dto/tool.ts` | Zod 스키마와 타입 |

- 의존성은 `src/server/container.ts`에서 주입합니다.
- 페이지는 Server Component에서 Service를 직접 호출하므로 별도 API 라우트를 만들지 않습니다.
- 읽기 전용이라 DB 트랜잭션은 해당하지 않으며, 별도 DB를 사용하지 않습니다.

## 7. 비기능 요구사항

### Notion API

- `Client` 생성 시 `notionVersion: "2026-12-01"`을 지정합니다. 지정하지 않으면 SDK 기본 버전이 사용됩니다.
- 조회할 때 `filter_properties`에 위 6개 필드를 모두 전달합니다. `2026-12-01`에서는 생략하면 제목만 반환됩니다.
- 조회에는 database ID가 아닌 **data source ID**를 사용합니다.
- `공개` 필터는 Notion 조회 조건으로 적용합니다.
- 한 번에 최대 100건이므로 `has_more`가 있으면 이어서 조회합니다.

### 성능과 안정성

- 페이지는 5분(`revalidate = 300`) 단위로 재검증합니다. Notion 수정 사항은 약 5분 뒤부터 반영됩니다.
- 요청 한도(429)를 넘으면 `Retry-After`를 따릅니다.

### 보안

- `NOTION_TOKEN`, `NOTION_DATA_SOURCE_ID`는 `.env.local`에만 저장하고 서버에서만 읽습니다.
- integration에는 읽기 권한만 부여합니다.
- `http`, `https`가 아닌 URL은 링크로 만들지 않습니다.

## 8. MVP 범위

**포함**

- 공개된 도구 목록 조회
- 카테고리 필터
- 외부 링크 열기
- 로딩, 오류, 빈 상태
- 반응형 화면

**제외**

- 태그
- 검색, 정렬 변경 (MVP 이후 로드맵 4단계에서 추가)
- 상세 페이지, Notion 본문 렌더링
- 로그인, 즐겨찾기, 댓글
- 웹에서 콘텐츠 등록 및 수정
- 로고 이미지

## 9. 구현 단계

| 단계 | 작업 | 예상 |
|---|---|---|
| 0. 준비 | Notion DB 생성, integration 연결, 샘플 5건 입력, `.env.local` 작성 | 시간 제외 |
| 1. 설정 | `npm install`, `@notionhq/client` 설치, `.env.example`에 변수 추가, `package.json`에 `engines.node` 지정 | 5분 |
| 2. 데이터 | DTO, Service 테스트 작성 후 DTO, Repository, Service 구현 | 10분 |
| 3. 화면 | `/tools` 페이지, 카드, 필터, 로딩·오류·빈 상태 | 10분 |
| 4. 검증 | lint, 타입 검사, 테스트, 빌드, 화면 확인 후 커밋 | 5분 |

구현 전에 설치된 `node_modules/next/dist/docs/`에서 캐싱과 오류 처리 문서를 확인합니다.

## 10. 완료 기준

- [ ] `공개`를 체크한 도구만 평점 순으로 보인다
- [ ] 카테고리를 선택하면 해당 도구만 보인다
- [ ] 설명, 카테고리, 평점, URL이 제목과 함께 표시된다
- [ ] Notion에서 수정한 내용이 재배포 없이 반영된다
- [ ] 토큰이 클라이언트 번들에 포함되지 않는다
- [ ] lint, 타입 검사, 테스트, 빌드가 통과한다

## 참고 자료

- [Notion API 버전별 변경 사항](https://developers.notion.com/reference/changes-by-version)
- [2026-12-01 업그레이드 가이드](https://developers.notion.com/guides/get-started/upgrade-guide-2026-12-01)
- [Query a data source](https://developers.notion.com/reference/query-a-data-source)
- [요청 한도](https://developers.notion.com/reference/request-limits)
