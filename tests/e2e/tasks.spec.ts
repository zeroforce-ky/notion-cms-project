import { expect, test } from "@playwright/test";

test("할 일 CRUD와 다크 모드", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await page.getByRole("link", { name: "대시보드 열기" }).click();
  await page.getByRole("link", { name: "할 일" }).click();

  await page.getByLabel("새 할 일").fill("e2e 작업");
  await page.getByRole("button", { name: "추가" }).click();
  await expect(page.getByText("e2e 작업", { exact: true })).toBeVisible();

  await page.getByRole("checkbox", { name: "e2e 작업 완료" }).click();
  await expect(page.getByRole("checkbox", { name: "e2e 작업 완료" })).toBeChecked();

  await page.getByRole("button", { name: "e2e 작업 수정" }).click();
  await page.getByLabel("제목 수정").fill("수정된 작업");
  await page.getByRole("button", { name: "저장" }).click();
  await expect(page.getByText("수정된 작업", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "수정된 작업 삭제" }).click();
  await expect(page.getByText("아직 할 일이 없습니다.")).toBeVisible();

  const html = page.locator("html");
  const wasDark = ((await html.getAttribute("class")) ?? "").includes("dark");
  await page.getByRole("button", { name: "테마 전환" }).click();
  if (wasDark) {
    await expect(html).not.toHaveClass(/dark/);
  } else {
    await expect(html).toHaveClass(/dark/);
  }

  expect(errors).toEqual([]);
});
