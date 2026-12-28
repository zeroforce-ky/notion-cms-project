import { expect, test, type Page } from "@playwright/test";

const titles = (page: Page) => page.locator('li [data-slot="card-title"]');

test.beforeEach(async ({ page }) => {
  await page.goto("/tools");
});

test("평점순 목록, 카테고리, 검색, 정렬이 함께 동작한다", async ({ page }) => {
  await expect(titles(page)).toHaveText(["Alpha", "Gamma", "Beta"]);
  await expect(page.getByText("NEW", { exact: true })).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Alpha 바로가기 (새 탭)" })).toHaveAttribute(
    "target",
    "_blank",
  );

  const coding = page.getByRole("button", { name: "코딩" });
  // 하이드레이션 전의 클릭은 무시되므로 반영될 때까지 다시 시도한다
  await expect(async () => {
    await coding.click();
    await expect(coding).toHaveAttribute("aria-pressed", "true", { timeout: 1000 });
  }).toPass();
  await expect(titles(page)).toHaveText(["Alpha", "Beta"]);

  await page.getByRole("searchbox").fill("beta");
  await expect(titles(page)).toHaveText(["Beta"]);

  await page.getByRole("searchbox").fill("없는 도구");
  await expect(page.getByText("표시할 도구가 없습니다.")).toBeVisible();

  await page.getByRole("searchbox").fill("");
  await page.getByRole("button", { name: "전체" }).press("Enter");
  await page.getByRole("combobox", { name: "정렬" }).selectOption("name");
  await expect(titles(page)).toHaveText(["Alpha", "Beta", "Gamma"]);
});

for (const [width, columns] of [
  [375, 1],
  [768, 2],
  [1280, 3],
]) {
  test(`너비 ${width}px에서 ${columns}열이고 가로 넘침이 없다`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await expect(titles(page)).toHaveCount(3);

    const layout = await page.evaluate(() => ({
      columns: getComputedStyle(document.querySelector("main ul")!).gridTemplateColumns.split(" ")
        .length,
      overflow: document.documentElement.scrollWidth > window.innerWidth,
    }));
    expect(layout).toEqual({ columns, overflow: false });
  });
}
