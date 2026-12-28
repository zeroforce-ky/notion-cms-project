import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createDatabase, type DatabaseHandle } from "@/server/db/client";
import { activityLogs, tasks } from "@/server/db/schema";
import { NotFoundError } from "@/server/http/errors";
import { createRepositories } from "@/server/repositories";
import { createTaskService, type TaskService } from "@/server/services/taskService";

let handle: DatabaseHandle;
let service: TaskService;

beforeAll(async () => {
  handle = await createDatabase({ dataDir: "memory://" });
  service = createTaskService({ db: handle.db, createRepositories });
});

afterAll(async () => {
  await handle.close();
});

beforeEach(async () => {
  await handle.db.delete(activityLogs);
  await handle.db.delete(tasks);
});

const readActions = async () =>
  (await handle.db.select().from(activityLogs).orderBy(activityLogs.id)).map((log) => log.action);

// 활동 로그 저장이 실패하는 상황을 만드는 서비스
const createFailingService = () =>
  createTaskService({
    db: handle.db,
    createRepositories: (executor) => ({
      ...createRepositories(executor),
      activityLogs: {
        create: async () => {
          throw new Error("log failure");
        },
      },
    }),
  });

describe("TaskService", () => {
  it("할 일을 생성하고 로그를 남긴다", async () => {
    const task = await service.create({ title: "first" });

    expect(task).toMatchObject({ title: "first", done: false });
    expect(await service.list()).toHaveLength(1);
    expect(await readActions()).toEqual(["created"]);
  });

  it("최신 항목이 먼저 조회된다", async () => {
    await service.create({ title: "old" });
    await service.create({ title: "new" });

    expect((await service.list()).map((task) => task.title)).toEqual(["new", "old"]);
  });

  it("수정하고 삭제하면 로그가 순서대로 남는다", async () => {
    const { id } = await service.create({ title: "a" });

    expect(await service.update(id, { done: true })).toMatchObject({ title: "a", done: true });
    await service.remove(id);

    expect(await service.list()).toEqual([]);
    expect(await readActions()).toEqual(["created", "updated", "deleted"]);
  });

  it("없는 항목은 NotFoundError", async () => {
    await expect(service.update(999, { done: true })).rejects.toBeInstanceOf(NotFoundError);
    await expect(service.remove(999)).rejects.toBeInstanceOf(NotFoundError);
    expect(await readActions()).toEqual([]);
  });

  it("로그 저장이 실패하면 생성/수정/삭제가 모두 롤백된다", async () => {
    const failing = createFailingService();
    await expect(failing.create({ title: "x" })).rejects.toThrow("log failure");
    expect(await service.list()).toEqual([]);

    const { id } = await service.create({ title: "keep" });
    await expect(failing.update(id, { title: "changed" })).rejects.toThrow("log failure");
    await expect(failing.remove(id)).rejects.toThrow("log failure");

    expect(await service.list()).toMatchObject([{ id, title: "keep" }]);
  });
});
