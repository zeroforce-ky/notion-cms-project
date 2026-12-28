import type { DbExecutor } from "@/server/db/client";
import { createActivityLogRepository } from "./activityLogRepository";
import { createTaskRepository } from "./taskRepository";

export const createRepositories = (db: DbExecutor) => ({
  tasks: createTaskRepository(db),
  activityLogs: createActivityLogRepository(db),
});

export type Repositories = ReturnType<typeof createRepositories>;
