import { toolSchema, type Tool } from "@/server/dto/tool";
import type { ToolRepository } from "@/server/repositories/toolRepository";

interface ToolServiceDeps {
  repository: ToolRepository;
  logger?: Pick<Console, "warn">;
}

const describeRecord = (record: unknown) => {
  const { id, name } = (record ?? {}) as { id?: unknown; name?: unknown };
  return `${String(name || "이름 없음")} (${String(id)})`;
};

export function createToolService({ repository, logger = console }: ToolServiceDeps) {
  return {
    list: async (): Promise<Tool[]> => {
      const tools = (await repository.findPublished()).flatMap((record) => {
        const result = toolSchema.safeParse(record);
        if (result.success) {
          return [result.data];
        }
        const invalid = result.error.issues.map((issue) => issue.path.join(".")).join(", ");
        logger.warn(`[tools] 제외: ${describeRecord(record)} - 잘못된 값: ${invalid}`);
        return [];
      });

      // 평점이 없는 항목은 뒤로 보낸다
      return tools.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    },
  };
}

export type ToolService = ReturnType<typeof createToolService>;
