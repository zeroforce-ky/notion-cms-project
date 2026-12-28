#!/usr/bin/env bash
# PreToolUse: .env 파일 수정은 차단하고, 강제 push는 사용자에게 확인한다
source "$(dirname "$0")/common.sh"

decide() {
  jq -n --arg decision "$1" --arg reason "$2" '{
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: $decision,
      permissionDecisionReason: $reason
    }
  }'
  exit 0
}

file=$(readInput '.tool_input.file_path')
name=${file##*[/\\]}

case "$name" in
  .env.example) ;;
  .env | .env.*) decide deny "비밀 값이 있는 $name 파일은 직접 수정해 주세요." ;;
esac

command=$(readInput '.tool_input.command')
forcePush='git[^;&|]*[[:space:]]push[^;&|]*[[:space:]](--force|-[a-zA-Z]*f|\+)'

if [[ $command =~ $forcePush ]]; then
  decide ask "강제 push는 원격 기록을 덮어씁니다."
fi
