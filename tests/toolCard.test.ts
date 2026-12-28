import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ToolCard } from "@/components/tools/toolCard";
import type { Tool } from "@/server/dto/tool";

const tool: Tool = {
  id: "1",
  name: "Claude",
  category: "챗봇",
  description: "AI 어시스턴트",
  url: "https://claude.ai",
  rating: 5,
  createdAt: "2026-01-01T00:00:00.000Z",
  isNew: false,
};

const render = (value: Tool) => renderToStaticMarkup(createElement(ToolCard, { tool: value }));

describe("ToolCard", () => {
  it("정보와 새 탭 링크를 표시한다", () => {
    const html = render(tool);

    for (const value of ["Claude", "챗봇", "AI 어시스턴트", "평점 5"]) {
      expect(html).toContain(value);
    }
    expect(html).toContain('href="https://claude.ai"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it("새 항목에만 NEW 배지를 표시한다", () => {
    expect(render({ ...tool, isNew: true })).toContain("NEW");
    expect(render(tool)).not.toContain("NEW");
  });

  it("평점이 없어도 표시한다", () => {
    expect(render({ ...tool, rating: null })).toContain("평점 없음");
  });
});
