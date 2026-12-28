import type { ApiResponse } from "@/server/http/response";

export async function apiRequest<T>(url: string, method: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = (await response.json()) as ApiResponse<T>;

  if (!result.success) {
    throw new Error(result.error.message);
  }
  return result.data;
}
