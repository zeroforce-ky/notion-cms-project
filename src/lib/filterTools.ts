import type { Tool, ToolCategory } from "@/server/dto/tool";

export type ToolSort = "rating" | "name";

interface FilterOptions {
  query: string;
  category: ToolCategory | null;
  sort: ToolSort;
}

export function filterTools(tools: Tool[], { query, category, sort }: FilterOptions) {
  const keyword = query.trim().toLowerCase();
  const matched = tools.filter(
    (tool) =>
      (!category || tool.category === category) &&
      `${tool.name}\n${tool.description}`.toLowerCase().includes(keyword),
  );

  // 평점순은 Service가 정렬한 순서를 그대로 쓴다
  return sort === "name" ? matched.sort((a, b) => a.name.localeCompare(b.name, "ko")) : matched;
}
