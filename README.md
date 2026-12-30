# Playwright API Testing Toolkit

**Documentation:** [Project site](https://jitendra-jitu.github.io/playwright-api-testing-toolkit/) · [Issues](https://github.com/jitendra-jitu/playwright-api-testing-toolkit/issues) · [Contributing](CONTRIBUTING.md)

[![CI](https://github.com/jitendra-jitu/playwright-api-testing-toolkit/actions/workflows/ci.yml/badge.svg)](https://github.com/jitendra-jitu/playwright-api-testing-toolkit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A lightweight TypeScript toolkit for maintainable REST API testing with Playwright Test. Build reusable API clients, assert responses, handle eventual consistency, and keep API checks in the same TypeScript test workflow as your browser tests.

> **Project status:** early development (0.1.0). The API may evolve before the first stable release. This project is not affiliated with Microsoft or the Playwright team. Feedback, bug reports, and contributions are welcome.

**Who is this for?** QA engineers and TypeScript developers who use Playwright Test and want reusable API testing helpers without adopting a separate HTTP client.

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

## Why use this instead of calling Playwright directly?

Playwright's built-in API testing is the foundation and remains fully available. This toolkit is an optional convenience layer for teams that want a shared client, consistent non-2xx errors, reusable assertions, environment configuration, and bounded polling in one small package. If your project does not need these conventions, using Playwright's native `request` fixture directly is a good choice.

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

## Examples and guides

- [Basic API test](examples/basic-api.spec.ts) — make a request and assert the response.
- [Authenticated API client](examples/authenticated-api.spec.ts) — pass bearer credentials from environment variables.
- [Polling for eventual consistency](#waiting-for-eventual-consistency) — wait for an API resource to reach a target state with a deadline.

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

Contributions are welcome, including documentation improvements, reproducible bug reports, tests, and carefully scoped features. Please read [CONTRIBUTING.md](CONTRIBUTING.md), check the [open issues](https://github.com/jitendra-jitu/playwright-api-testing-toolkit/issues), and comment before starting substantial work. First-time contributors are welcome; please ask questions if an issue is unclear.

## Security

Please see [SECURITY.md](SECURITY.md). Never include production secrets or customer data in issues, examples, or test fixtures.

## License

MIT. See [LICENSE](LICENSE).
