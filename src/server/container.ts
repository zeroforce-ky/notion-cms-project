import "server-only";
import { createDatabase } from "@/server/db/client";
import { createNotionClient } from "@/server/notion/client";
import { readNotionEnv } from "@/server/notion/env";
import { createRepositories } from "@/server/repositories";
import { createNotionToolRepository } from "@/server/repositories/notionToolRepository";
import { createTaskService, type TaskService } from "@/server/services/taskService";
import { createToolService } from "@/server/services/toolService";

// 개발 모드의 HMR에서도 DB 연결을 하나만 유지한다
const globalStore = globalThis as typeof globalThis & {
  taskService?: Promise<TaskService>;
};

async function buildTaskService() {
  const { db } = await createDatabase({
    url: process.env.DATABASE_URL,
    dataDir: process.env.PGLITE_DATA_DIR,
  });
  return createTaskService({ db, createRepositories });
}

export function getTaskService() {
  globalStore.taskService ??= buildTaskService().catch((error) => {
    // 초기화에 실패하면 다음 요청에서 다시 시도한다
    globalStore.taskService = undefined;
    throw error;
  });
  return globalStore.taskService;
}

export function getToolService() {
  const { token, dataSourceId } = readNotionEnv();
  const repository = createNotionToolRepository(createNotionClient(token), dataSourceId);
  return createToolService({ repository });
}
