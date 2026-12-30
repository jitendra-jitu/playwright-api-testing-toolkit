import { test, expect } from "@playwright/test";
import { ApiClient, authHeaders } from "../src/index.js";

test("calls an authenticated API", async ({ request }) => {
  const baseUrl = process.env.API_BASE_URL;
  const token = process.env.API_TOKEN;

  if (!baseUrl || !token) {
    test.skip(true, "Set API_BASE_URL and API_TOKEN to run this example.");
    return;
  }

  const api = new ApiClient(request, baseUrl);
  const response = await api.get("/profile", {
    headers: authHeaders(token)
  });

  expect(response.ok()).toBeTruthy();
});
