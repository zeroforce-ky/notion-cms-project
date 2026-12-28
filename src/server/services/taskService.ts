import type { DbExecutor } from "@/server/db/client";
import type { CreateTaskDto, TaskDto, UpdateTaskDto } from "@/server/dto/task";
import { NotFoundError } from "@/server/http/errors";
import type { Repositories } from "@/server/repositories";
import type { TaskEntity } from "@/server/repositories/taskRepository";

interface TaskServiceDeps {
  db: DbExecutor;
  createRepositories: (db: DbExecutor) => Repositories;
}

const toDto = (task: TaskEntity): TaskDto => ({
  id: task.id,
  title: task.title,
  done: task.done,
  createdAt: task.createdAt.toISOString(),
  updatedAt: task.updatedAt.toISOString(),
});

const assertFound = (task: TaskEntity | undefined): TaskEntity => {
  if (!task) {
    throw new NotFoundError("할 일을 찾을 수 없습니다.");
  }
  return task;
};

export function createTaskService({ db, createRepositories }: TaskServiceDeps) {
  // 할 일 변경과 활동 로그는 함께 성공하거나 함께 롤백된다
  const inTransaction = <T>(work: (repositories: Repositories) => Promise<T>) =>
    db.transaction((tx) => work(createRepositories(tx)));

  return {
    list: async () => (await createRepositories(db).tasks.findAll()).map(toDto),

    create: ({ title }: CreateTaskDto) =>
      inTransaction(async ({ tasks, activityLogs }) => {
        const task = await tasks.create(title);
        await activityLogs.create(task.id, "created");
        return toDto(task);
      }),

    update: (id: number, changes: UpdateTaskDto) =>
      inTransaction(async ({ tasks, activityLogs }) => {
        const task = assertFound(await tasks.update(id, changes));
        await activityLogs.create(task.id, "updated");
        return toDto(task);
      }),

    remove: (id: number) =>
      inTransaction(async ({ tasks, activityLogs }) => {
        const task = assertFound(await tasks.delete(id));
        await activityLogs.create(task.id, "deleted");
        return { id: task.id };
      }),
  };
}

export type TaskService = ReturnType<typeof createTaskService>;
