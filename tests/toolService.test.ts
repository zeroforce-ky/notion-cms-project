import { describe, expect, it, vi } from "vitest";
import { createToolService } from "@/server/services/toolService";

const record = (name: string, rating: number | null, override = {}) => ({
  id: name,
  name,
  category: "챗봇",
  description: "설명",
  url: "https://example.com",
  rating,
  ...override,
});

const createService = (records: unknown[], warn = vi.fn()) =>
  createToolService({ repository: { findPublished: async () => records }, logger: { warn } });

describe("ToolService", () => {
  it("평점 높은 순으로, 평점 없는 항목은 뒤에 둔다", async () => {
    const tools = await createService([
      record("없음", null),
      record("삼", 3),
      record("오", 5),
    ]).list();

    expect(tools.map((tool) => tool.name)).toEqual(["오", "삼", "없음"]);
  });

  it("잘못된 항목만 제외하고 로그를 남긴다", async () => {
    const warn = vi.fn();
    const tools = await createService(
      [record("정상", 4), record("오류", 4, { url: null })],
      warn,
    ).list();

    expect(tools.map((tool) => tool.name)).toEqual(["정상"]);
    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0][0]).toContain("오류");
    expect(warn.mock.calls[0][0]).toContain("url");
  });

  it("항목이 없으면 빈 목록이다", async () => {
    expect(await createService([]).list()).toEqual([]);
  });

  it("조회 실패는 그대로 전달한다", async () => {
    const service = createToolService({
      repository: {
        findPublished: async () => {
          throw new Error("notion down");
        },
      },
    });

    await expect(service.list()).rejects.toThrow("notion down");
  });
});
