import { getTaskService } from "@/server/container";
import { createTaskSchema } from "@/server/dto/task";
import { handle, ok, readJson } from "@/server/http/response";

export const dynamic = "force-dynamic";

export const GET = () =>
  handle(async () => ok(await (await getTaskService()).list()));

export const POST = (request: Request) =>
  handle(async () => {
    const dto = createTaskSchema.parse(await readJson(request));
    return ok(await (await getTaskService()).create(dto), 201);
  });
