import { desc, eq } from "drizzle-orm";
import type { DbExecutor } from "@/server/db/client";
import { tasks } from "@/server/db/schema";

export type TaskEntity = typeof tasks.$inferSelect;
export type TaskChanges = Partial<Pick<TaskEntity, "title" | "done">>;

export interface TaskRepository {
  findAll: () => Promise<TaskEntity[]>;
  create: (title: string) => Promise<TaskEntity>;
  update: (id: number, changes: TaskChanges) => Promise<TaskEntity | undefined>;
  delete: (id: number) => Promise<TaskEntity | undefined>;
}

export const createTaskRepository = (db: DbExecutor): TaskRepository => ({
  findAll: () => db.select().from(tasks).orderBy(desc(tasks.id)),
  create: async (title) => {
    const [task] = await db.insert(tasks).values({ title }).returning();
    return task;
  },
  update: async (id, changes) => {
    const [task] = await db
      .update(tasks)
      .set({ ...changes, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    return task;
  },
  delete: async (id) => {
    const [task] = await db.delete(tasks).where(eq(tasks.id, id)).returning();
    return task;
  },
});
