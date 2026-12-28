import { z } from "zod";

const title = z
  .string()
  .trim()
  .min(1, "제목을 입력해 주세요.")
  .max(200, "제목은 200자 이하여야 합니다.");

export const createTaskSchema = z.strictObject({ title });

export const updateTaskSchema = z
  .strictObject({ title: title.optional(), done: z.boolean().optional() })
  .refine((value) => value.title !== undefined || value.done !== undefined, {
    message: "변경할 값이 없습니다.",
  });

// PostgreSQL integer 최댓값을 넘는 id는 거절한다
export const taskIdSchema = z.coerce.number().int().positive().max(2_147_483_647);

export type CreateTaskDto = z.infer<typeof createTaskSchema>;
export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;

export interface TaskDto {
  id: number;
  title: string;
  done: boolean;
  createdAt: string;
  updatedAt: string;
}
