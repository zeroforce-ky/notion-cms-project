#!/usr/bin/env bash
# PostToolUse: 수정한 파일만 ESLint로 검사한다
source "$(dirname "$0")/common.sh"

file=$(readInput '.tool_input.file_path')

case "$file" in
  *.ts | *.tsx | *.mts | *.mjs) ;;
  *) exit 0 ;;
esac

cd "$CLAUDE_PROJECT_DIR" || exit 1

if ! output=$(npx --no-install eslint "$file" 2>&1); then
  printf '%s\n' "$output" >&2
  exit 2 # 오류 내용이 Claude에게 전달된다
fi
