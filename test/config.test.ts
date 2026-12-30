import test from "node:test";
import assert from "node:assert/strict";
import { authHeaders, loadApiConfig } from "../src/config.js";

test("loads API configuration", () => {
  assert.deepEqual(loadApiConfig({ API_BASE_URL: "https://api.example.com", API_TIMEOUT: "5000" }), {
    baseUrl: "https://api.example.com",
    timeout: 5000
  });
});

test("requires API_BASE_URL", () => {
  assert.throws(() => loadApiConfig({}), /API_BASE_URL is required/);
});

test("rejects invalid timeout", () => {
  assert.throws(() => loadApiConfig({ API_BASE_URL: "https://api.example.com", API_TIMEOUT: "-1" }), /positive number/);
});

test("builds bearer auth headers", () => {
  assert.deepEqual(authHeaders("secret"), { Authorization: "Bearer secret" });
  assert.deepEqual(authHeaders(), {});
});
