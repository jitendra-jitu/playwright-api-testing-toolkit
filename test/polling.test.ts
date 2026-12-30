import test from "node:test";
import assert from "node:assert/strict";
import { pollUntil, PollTimeoutError } from "../src/polling.js";

test("polls until the predicate is satisfied", async () => {
  let attempts = 0;
  const result = await pollUntil(async () => {
    attempts += 1;
    return { ready: attempts >= 3 };
  }, {
    intervalMs: 1,
    timeoutMs: 200,
    predicate: value => value.ready
  });

  assert.deepEqual(result, { ready: true });
  assert.equal(attempts, 3);
});

test("throws PollTimeoutError when the condition is never satisfied", async () => {
  await assert.rejects(
    () => pollUntil(async () => false, {
      intervalMs: 2,
      timeoutMs: 10,
      predicate: Boolean,
      timeoutMessage: "Resource did not become available"
    }),
    (error: unknown) => error instanceof PollTimeoutError &&
      error.timeoutMs === 10 &&
      error.message === "Resource did not become available"
  );
});

test("validates timeout and interval values", async () => {
  await assert.rejects(
    () => pollUntil(async () => true, { timeoutMs: 0, predicate: Boolean }),
    /timeoutMs must be a positive number/
  );
  await assert.rejects(
    () => pollUntil(async () => true, { intervalMs: -1, predicate: Boolean }),
    /intervalMs must be a positive number/
  );
});

test("supports cancellation", async () => {
  const controller = new AbortController();
  controller.abort(new Error("cancelled"));

  await assert.rejects(
    () => pollUntil(async () => false, {
      intervalMs: 2,
      timeoutMs: 100,
      predicate: Boolean,
      signal: controller.signal
    }),
    /cancelled/
  );
});
