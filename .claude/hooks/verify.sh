#!/usr/bin/env bash
# Stop: 커밋하지 않은 코드 변경이 있으면 타입 검사와 테스트를 실행한다
source "$(dirname "$0")/common.sh"

# 이 훅 때문에 이미 이어서 작업한 경우에는 반복하지 않는다
[ "$(readInput '.stop_hook_active')" = "true" ] && exit 0

cd "$CLAUDE_PROJECT_DIR" || exit 1

changes=$(git status --porcelain --untracked-files=all -- src tests drizzle package.json '*.config.*' tsconfig.json)
[ -z "$changes" ] && exit 0

if ! output=$({ npm run typecheck && npm test; } 2>&1); then
  printf '타입 검사 또는 테스트가 실패했습니다.\n%s\n' "$(printf '%s' "$output" | tail -n 40)" >&2
  exit 2
fi
