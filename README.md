# Playwright API Testing Toolkit

[![CI](https://github.com/jitendra-jitu/playwright-api-testing-toolkit/actions/workflows/ci.yml/badge.svg)](https://github.com/jitendra-jitu/playwright-api-testing-toolkit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A lightweight TypeScript helper library for maintainable API tests using Playwright's native `APIRequestContext`.

> **Project status:** early development (0.1.0). The toolkit is intentionally small and its public API may evolve. Feedback, bug reports, and contributions are welcome.

## Why this project?

Playwright already provides capable API testing primitives. This toolkit adds a thin reusable layer for teams that want consistent request methods, typed JSON helpers, predictable HTTP errors, and environment-based configuration—without introducing another HTTP client.

## Requirements

- Node.js 20+
- TypeScript 5.7+
- `@playwright/test` 1.45+

## Install

**The npm package has not been published yet.** Until the first verified release is available, install the development version from source:

```bash
git clone https://github.com/jitendra-jitu/playwright-api-testing-toolkit.git
cd playwright-api-testing-toolkit
npm install
```

After the first npm release, installation will be available with `npm install playwright-api-testing-toolkit`.

## Quick start

```ts
import { test, expect } from "@playwright/test";
import { ApiClient, expectStatus } from "./src/index.js";

test("retrieve a post", async ({ request }) => {
  const api = new ApiClient(request, "https://jsonplaceholder.typicode.com");
  const response = await api.get("/posts/1");

  expectStatus(response, 200);
  await expect(response).toBeOK();
  const post = await response.json();
  expect(post).toMatchObject({ id: 1, userId: 1 });
});
```

## Authentication

Pass authorization headers through Playwright's request options:

```ts
import { ApiClient, authHeaders } from "./src/index.js";

const api = new ApiClient(request, process.env.API_BASE_URL);
const response = await api.get("/profile", {
  headers: authHeaders(process.env.API_TOKEN)
});
```

Never commit real tokens or credentials. Use environment variables locally and repository secrets in CI.

## Features

| Export | Purpose |
|---|---|
| `ApiClient` | GET, POST, PUT, PATCH, DELETE and JSON convenience methods |
| `ApiError` | Error containing HTTP status, status text, and request URL |
| `expectStatus` | Assert an exact HTTP status |
| `expectSuccess` | Assert a successful 2xx response |
| `expectJson` | Compare selected JSON fields |
| `loadApiConfig` | Read API settings from environment variables |
| `authHeaders` | Build a Bearer authorization header |
| `pollUntil` | Poll an asynchronous probe until a condition is met, with a timeout and cancellation |
| `PollTimeoutError` | Error raised when polling reaches its deadline |

## Waiting for eventual consistency

Some APIs accept a write before the updated state is immediately visible to reads. Use `pollUntil` to wait for that state without unbounded loops:

```ts
import { pollUntil } from "./src/index.js";

const order = await pollUntil(
  () => api.getJson<{ status: string }>("/orders/123"),
  {
    timeoutMs: 10_000,
    intervalMs: 500,
    predicate: value => value.status === "processed"
  }
);
```

Polling is bounded by `timeoutMs` and can be cancelled with an `AbortSignal`.

## Configuration

- `API_BASE_URL` — required by `loadApiConfig`
- `API_TOKEN` — optional bearer token
- `API_TIMEOUT` — optional positive timeout in milliseconds

## Development

```bash
npm install
npm run typecheck
npm test
npm run build
npx playwright test
```

The sample Playwright test calls the public JSONPlaceholder demo API and requires network access. Unit tests use a local HTTP server.

## Roadmap

- [x] Add bounded polling for eventual-consistency checks
- [ ] Expand unit and integration test coverage
- [ ] Add schema validation examples (Zod and JSON Schema)
- [ ] Add bounded retry and polling utilities
- [ ] Add pagination helpers and request/response hooks
- [ ] Publish to npm after API review and initial community feedback

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. Bug reports and feature requests are welcome.

## Security

Please see [SECURITY.md](SECURITY.md). Never include production secrets or customer data in issues, examples, or test fixtures.

## License

MIT. See [LICENSE](LICENSE).
