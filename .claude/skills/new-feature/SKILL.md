---
name: new-feature
description: 레이어드 아키텍처(Controller → Service → Repository)에 맞춰 새 기능을 계획, 테스트, 구현한다.
argument-hint: "[기능 설명]"
disable-model-invocation: true
---

추가할 기능: $ARGUMENTS

기능 설명이 비어 있으면 먼저 무엇을 만들지 묻는다.
`tasks` 예제(`src/server/`, `src/app/api/tasks/`)의 구조와 스타일을 따른다.

1. **조사**: 관련 코드를 읽는다. Next.js API는 `node_modules/next/dist/docs/`에서 확인한다.
2. **계획**: 바꿀 파일, 스키마, API, 화면을 정리해 보여주고 승인을 받는다.
3. **테스트**: Service와 API 테스트를 `tests/`에 먼저 작성한다.
4. **구현**: 아래 순서로 만든다.
   - `src/server/db/schema.ts` 수정 후 `npm run db:generate`
   - `src/server/repositories/`
   - `src/server/dto/` (Zod 스키마)
   - `src/server/services/` (여러 변경은 하나의 트랜잭션으로)
   - `src/server/container.ts` (의존성 조립)
   - `src/app/api/` (`handle`, `ok`로 공통 응답 형식과 에러 처리)
   - 화면
5. **검증**: `check` skill의 절차를 실행한다.

커밋은 요청받았을 때만 한다.
