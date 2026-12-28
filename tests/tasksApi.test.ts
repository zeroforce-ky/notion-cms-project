import { describe, expect, it } from "vitest";
import { DELETE, PATCH } from "@/app/api/tasks/[id]/route";
import { GET, POST } from "@/app/api/tasks/route";

const jsonRequest = (method: string, body: string) =>
  new Request("http://localhost/api/tasks", {
    method,
    headers: { "content-type": "application/json" },
    body,
  });

const context = (id: string) => ({ params: Promise.resolve({ id }) });

describe("/api/tasks", () => {
  it("생성, 조회, 수정, 삭제가 공통 응답 형식을 따른다", async () => {
    const created = await POST(jsonRequest("POST", JSON.stringify({ title: "  api  " })));
    expect(created.status).toBe(201);
    const { success, data } = await created.json();
    expect(success).toBe(true);
    expect(data.title).toBe("api");

    const listed = await (await GET()).json();
    expect(listed.data).toHaveLength(1);

    const updated = await PATCH(jsonRequest("PATCH", '{"done":true}'), context(String(data.id)));
    expect((await updated.json()).data.done).toBe(true);

    const removed = await DELETE(jsonRequest("DELETE", ""), context(String(data.id)));
    expect(await removed.json()).toEqual({ success: true, data: { id: data.id } });
  });

  it.each([
    ['{"title":"   "}', "VALIDATION_ERROR"],
    [`{"title":"${"a".repeat(201)}"}`, "VALIDATION_ERROR"],
    ['{"title":"a","extra":1}', "VALIDATION_ERROR"],
    ["not json", "INVALID_JSON"],
  ])("잘못된 생성 요청 %s 은 400", async (body, code) => {
    const response = await POST(jsonRequest("POST", body));

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ success: false, error: { code } });
  });

  it("빈 수정 요청과 잘못된 id는 400, 없는 id는 404", async () => {
    expect((await PATCH(jsonRequest("PATCH", "{}"), context("1"))).status).toBe(400);
    expect((await DELETE(jsonRequest("DELETE", ""), context("abc"))).status).toBe(400);
    expect((await DELETE(jsonRequest("DELETE", ""), context("9999999999"))).status).toBe(400);

    const missing = await DELETE(jsonRequest("DELETE", ""), context("12345"));
    expect(missing.status).toBe(404);
    expect((await missing.json()).error.code).toBe("NOT_FOUND");
  });
});
