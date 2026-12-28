import { ZodError } from "zod";
import { AppError } from "./errors";

export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } };

export const ok = <T>(data: T, status = 200) =>
  Response.json({ success: true, data } satisfies ApiResponse<T>, { status });

const failure = (status: number, code: string, message: string) =>
  Response.json({ success: false, error: { code, message } } satisfies ApiResponse<never>, {
    status,
  });

export async function handle(work: () => Promise<Response>): Promise<Response> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof ZodError) {
      return failure(400, "VALIDATION_ERROR", error.issues[0].message);
    }
    if (error instanceof AppError) {
      return failure(error.status, error.code, error.message);
    }
    // 내부 오류의 상세 내용은 응답에 노출하지 않는다
    console.error(error);
    return failure(500, "INTERNAL_ERROR", "서버 오류가 발생했습니다.");
  }
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError(400, "INVALID_JSON", "요청 본문이 올바른 JSON이 아닙니다.");
  }
}
