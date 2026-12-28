import type { DbExecutor } from "@/server/db/client";
import { activityLogs } from "@/server/db/schema";

export type ActivityAction = typeof activityLogs.$inferSelect.action;

export interface ActivityLogRepository {
  create: (taskId: number, action: ActivityAction) => Promise<void>;
}

export const createActivityLogRepository = (db: DbExecutor): ActivityLogRepository => ({
  create: async (taskId, action) => {
    await db.insert(activityLogs).values({ taskId, action });
  },
});
