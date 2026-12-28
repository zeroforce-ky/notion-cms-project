import { connection } from "next/server";
import { TaskManager } from "@/components/tasks/taskManager";
import { getTaskService } from "@/server/container";

export default async function TasksPage() {
  await connection();
  const tasks = await (await getTaskService()).list();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">할 일</h1>
      <TaskManager tasks={tasks} />
    </div>
  );
}
