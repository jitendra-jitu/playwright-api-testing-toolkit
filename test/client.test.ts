import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { request } from "@playwright/test";
import { ApiClient, ApiError } from "../src/client.js";

test("sends GET and POST requests and parses JSON", async () => {
  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(Buffer.from(chunk));
    const body = Buffer.concat(chunks).toString("utf8");

    res.setHeader("content-type", "application/json");
    if (req.url === "/missing") {
      res.statusCode = 404;
      res.end(JSON.stringify({ message: "not found" }));
      return;
    }
    res.end(JSON.stringify({
      method: req.method,
      path: req.url,
      body: body ? JSON.parse(body) : null
    }));
  });

  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address() as AddressInfo;
  const context = await request.newContext();

  try {
    const api = new ApiClient(context, `http://127.0.0.1:${address.port}`);
    const getResult = await api.getJson<{ method: string; path: string }>("/health");
    assert.deepEqual(getResult, { method: "GET", path: "/health", body: null });

    const postResult = await api.postJson<{ method: string; body: { title: string } }>(
      "/posts",
      { title: "Toolkit test" }
    );
    assert.equal(postResult.method, "POST");
    assert.deepEqual(postResult.body, { title: "Toolkit test" });

    await assert.rejects(
      () => api.getJson("/missing"),
      (error: unknown) => error instanceof ApiError && error.status === 404
    );
  } finally {
    await context.dispose();
    await new Promise<void>((resolve, reject) =>
      server.close(error => error ? reject(error) : resolve())
    );
  }
});

test("requires a base URL for relative paths", async () => {
  const context = await request.newContext();
  try {
    const api = new ApiClient(context);
    assert.throws(() => api.get("/relative"), /baseUrl is required/);
  } finally {
    await context.dispose();
  }
});


test("forwards PUT, PATCH, DELETE, headers, and query parameters", async () => {
  const server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(Buffer.from(chunk));
    const body = Buffer.concat(chunks).toString("utf8");

    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({
      method: req.method,
      url: req.url,
      token: req.headers["x-test-token"] ?? null,
      body: body ? JSON.parse(body) : null
    }));
  });

  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address() as AddressInfo;
  const context = await request.newContext();

  try {
    const api = new ApiClient(context, `http://127.0.0.1:${address.port}`);
    const options = {
      headers: { "x-test-token": "test-value" },
      params: { source: "unit-test" }
    };

    const put = await api.put("/resources/1", { name: "updated" }, options);
    assert.deepEqual(await put.json(), {
      method: "PUT",
      url: "/resources/1?source=unit-test",
      token: "test-value",
      body: { name: "updated" }
    });

    const patch = await api.patch("/resources/1", { active: true }, options);
    assert.deepEqual(await patch.json(), {
      method: "PATCH",
      url: "/resources/1?source=unit-test",
      token: "test-value",
      body: { active: true }
    });

    const deleted = await api.delete("/resources/1", options);
    assert.deepEqual(await deleted.json(), {
      method: "DELETE",
      url: "/resources/1?source=unit-test",
      token: "test-value",
      body: null
    });
  } finally {
    await context.dispose();
    await new Promise<void>((resolve, reject) =>
      server.close(error => error ? reject(error) : resolve())
    );
  }
});
