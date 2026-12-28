import { describe, expect, it, vi } from "vitest";
import { createNotionToolRepository } from "@/server/repositories/notionToolRepository";

const richText = (value: string) => [{ plain_text: value }];

const page = (id: string) => ({
  object: "page",
  id,
  url: "https://notion.so/page",
  created_time: "2026-01-01T00:00:00.000Z",
  properties: {
    이름: { type: "title", title: richText("Claude") },
    카테고리: { type: "select", select: { name: "챗봇" } },
    설명: { type: "rich_text", rich_text: [...richText("AI "), ...richText("도구")] },
    URL: { type: "url", url: "https://claude.ai" },
    평점: { type: "number", number: null },
    공개: { type: "checkbox", checkbox: true },
  },
});

describe("NotionToolRepository", () => {
  it("공개 조건과 필드를 지정하고 끝까지 조회한다", async () => {
    const query = vi
      .fn()
      .mockResolvedValueOnce({ results: [page("1")], has_more: true, next_cursor: "next" })
      .mockResolvedValueOnce({ results: [page("2")], has_more: false, next_cursor: null });
    const repository = createNotionToolRepository({ dataSources: { query } }, "source");

    const records = await repository.findPublished();

    expect(records).toHaveLength(2);
    expect(records[0]).toEqual({
      id: "1",
      name: "Claude",
      category: "챗봇",
      description: "AI 도구",
      url: "https://claude.ai",
      rating: null,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    expect(query.mock.calls[0][0]).toMatchObject({
      data_source_id: "source",
      filter_properties: ["이름", "카테고리", "설명", "URL", "평점", "공개"],
      filter: { property: "공개", checkbox: { equals: true } },
    });
    expect(query.mock.calls[1][0]).toMatchObject({ start_cursor: "next" });
  });
});
