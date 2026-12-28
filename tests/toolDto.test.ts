import { describe, expect, it } from "vitest";
import { toolSchema } from "@/server/dto/tool";
import { readNotionEnv } from "@/server/notion/env";

const valid = {
  id: "1",
  name: "Claude",
  category: "챗봇",
  description: "AI 어시스턴트",
  url: "https://claude.ai",
  rating: 5,
  createdAt: "2026-01-01T00:00:00.000Z",
};

describe("toolSchema", () => {
  it("정상 값을 통과시킨다", () => {
    expect(toolSchema.parse(valid)).toEqual(valid);
    expect(toolSchema.parse({ ...valid, rating: null }).rating).toBeNull();
  });

  it.each([
    ["이름 없음", { name: "  " }],
    ["카테고리 없음", { category: null }],
    ["모르는 카테고리", { category: "기타" }],
    ["설명 없음", { description: "" }],
    ["URL 없음", { url: null }],
    ["javascript URL", { url: "javascript:alert(1)" }],
    ["ftp URL", { url: "ftp://example.com" }],
    ["평점 범위 초과", { rating: 6 }],
  ])("%s은 거부한다", (_label, override) => {
    expect(toolSchema.safeParse({ ...valid, ...override }).success).toBe(false);
  });
});

describe("readNotionEnv", () => {
  it("값이 있으면 반환한다", () => {
    expect(readNotionEnv({ NOTION_TOKEN: "t", NOTION_DATA_SOURCE_ID: "d" })).toEqual({
      token: "t",
      dataSourceId: "d",
    });
  });

  it("없는 변수 이름을 오류에 담는다", () => {
    expect(() => readNotionEnv({})).toThrow(/NOTION_TOKEN, NOTION_DATA_SOURCE_ID/);
  });
});
