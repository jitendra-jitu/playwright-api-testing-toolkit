import type { APIResponse } from "@playwright/test";

export function expectStatus(response: APIResponse, expected: number): void {
  if (response.status() !== expected) {
    throw new Error(`Expected HTTP ${expected}, received HTTP ${response.status()}.`);
  }
}

export function expectSuccess(response: APIResponse): void {
  if (!response.ok()) {
    throw new Error(`Expected a successful response, received HTTP ${response.status()}.`);
  }
}

export async function expectJson<T extends Record<string, unknown>>(
  response: APIResponse,
  expected: Partial<T>
): Promise<void> {
  const actual = await response.json() as T;
  for (const [key, value] of Object.entries(expected)) {
    if (JSON.stringify(actual[key]) !== JSON.stringify(value)) {
      throw new Error(`JSON mismatch at "${key}": expected ${JSON.stringify(value)}, received ${JSON.stringify(actual[key])}`);
    }
  }
}
