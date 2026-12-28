import { describe, expect, it } from "vitest";
import type { Tool } from "@/server/dto/tool";
import { filterTools } from "@/lib/filterTools";

const tool = (name: string, category: Tool["category"], description: string): Tool => ({
  id: name,
  name,
  category,
  description,
  url: "https://example.com",
  rating: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  isNew: false,
});

// 평점순으로 정렬된 상태로 전달된다
const tools = [
  tool("Claude", "챗봇", "AI 어시스턴트"),
  tool("Zed", "코딩", "빠른 편집기"),
  tool("Aider", "코딩", "터미널 AI 도우미"),
];

const names = (options: Partial<Parameters<typeof filterTools>[1]>) =>
  filterTools(tools, { query: "", category: null, sort: "rating", ...options }).map(
    (item) => item.name,
  );

describe("filterTools", () => {
  it("기본은 전달받은 평점순이다", () => {
    expect(names({})).toEqual(["Claude", "Zed", "Aider"]);
  });

  it("이름과 설명을 대소문자 구분 없이 검색한다", () => {
    expect(names({ query: " claude " })).toEqual(["Claude"]);
    expect(names({ query: "편집기" })).toEqual(["Zed"]);
  });

  it("검색, 카테고리, 정렬을 함께 적용한다", () => {
    expect(names({ query: "ai", category: "코딩" })).toEqual(["Aider"]);
    expect(names({ category: "코딩", sort: "name" })).toEqual(["Aider", "Zed"]);
  });

  it("결과가 없으면 빈 목록이고 원본은 바꾸지 않는다", () => {
    expect(names({ query: "없는 값" })).toEqual([]);
    names({ sort: "name" });
    expect(tools[0].name).toBe("Claude");
  });
});
