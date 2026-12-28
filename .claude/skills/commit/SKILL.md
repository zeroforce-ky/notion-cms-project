---
name: commit
description: 검증을 통과한 변경 사항을 커밋한다. 인자로 push를 주면 원격에도 올린다.
argument-hint: "[push]"
disable-model-invocation: true
---

인자: $ARGUMENTS

1. `git status`와 `git diff`로 변경 내용을 확인한다. 변경이 없으면 알리고 끝낸다.
2. `.env*`(`.env.example` 제외), 비밀 키, `.data/`가 포함되지 않았는지 확인한다.
3. `check` skill의 절차를 실행한다. 실패한 상태에서는 커밋하지 않는다.
4. `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:` 중 하나로 시작하는 한국어 메시지로 커밋한다.
5. 인자가 `push`일 때만 `git push`한다. 거절되면 강제로 올리지 말고 이유를 보고한다.
