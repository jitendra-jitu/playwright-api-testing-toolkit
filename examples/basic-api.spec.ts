import { test, expect } from "@playwright/test";
import { ApiClient, expectStatus } from "../src/index.js";

test("fetches a sample post", async ({ request }) => {
  const api = new ApiClient(request, "https://jsonplaceholder.typicode.com");
  const response = await api.get("/posts/1");
  expectStatus(response, 200);
  await expect(response).toBeOK();
  const post = await response.json();
  expect(post).toMatchObject({ id: 1, userId: 1 });
});
