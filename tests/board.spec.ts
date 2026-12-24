import type { AddressInfo } from "node:net";
import { expect, test } from "@playwright/test";
import { createApp } from "../src/server.ts";

let server: ReturnType<typeof createApp>;
let url: string;

test.beforeEach(async () => {
  server = createApp();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

test.afterEach(() => {
  server.closeAllConnections();
  server.close();
});

test("starting a task updates the board", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Start Write release notes" }).click();
  await expect(page.getByRole("button", { name: "Finish Write release notes" })).toBeEnabled();
});

test("an old screen is told to refresh", async ({ page }) => {
  await page.goto(url);
  const start = page.getByRole("button", { name: "Start Write release notes" });
  await expect(start).toBeVisible();
  await page.request.post(`${url}/api/tasks/t1/advance`, { data: { version: 1 } });
  await start.click();
  await expect(page.getByRole("alert")).toContainText("changed elsewhere");
  await expect(page.getByRole("button", { name: "Finish Write release notes" })).toBeVisible();
});
