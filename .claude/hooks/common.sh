# 훅 공통 함수
if ! command -v jq >/dev/null 2>&1; then
  # exit 1: 작업은 막지 않고 안내만 한다 (jq 설치 명령까지 막히지 않도록)
  echo "Claude Code 훅에 jq가 필요합니다. 설치: winget install jqlang.jq (macOS: brew install jq). 설치 후 터미널을 다시 여세요." >&2
  exit 1
fi

input=$(cat)

# Windows용 jq는 CRLF를 출력하므로 CR을 제거한다
readInput() {
  printf '%s' "$input" | jq -r "$1 // empty" | tr -d '\r'
}
