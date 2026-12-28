import { getTaskService } from "@/server/container";
import { taskIdSchema, updateTaskSchema } from "@/server/dto/task";
import { handle, ok, readJson } from "@/server/http/response";

interface Context {
  params: Promise<{ id: string }>;
}

const readId = async ({ params }: Context) => taskIdSchema.parse((await params).id);

export const PATCH = (request: Request, context: Context) =>
  handle(async () => {
    const id = await readId(context);
    const dto = updateTaskSchema.parse(await readJson(request));
    return ok(await (await getTaskService()).update(id, dto));
  });

export const DELETE = (_request: Request, context: Context) =>
  handle(async () => ok(await (await getTaskService()).remove(await readId(context))));
