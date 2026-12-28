import type { ToolRepository } from "./toolRepository";

const record = (name: string, category: string, rating: number | null) => ({
  id: name,
  name,
  category,
  description: `${name} 설명`,
  url: "https://example.com",
  rating,
});

// E2E 테스트 전용 데이터
export const fixtureToolRepository: ToolRepository = {
  findPublished: async () => [
    record("Gamma", "챗봇", 3),
    record("Alpha", "코딩", 5),
    record("Beta", "코딩", null),
  ],
};
