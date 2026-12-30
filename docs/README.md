# Guides

This folder contains focused guides for common Playwright API testing workflows.

## Choosing the right level of abstraction

Playwright's `APIRequestContext` is already a capable HTTP client. Use it directly when you only need a few requests. Use this toolkit when a team benefits from shared conventions for request methods, JSON parsing, errors, assertions, environment configuration, or bounded polling.

## Keep secrets out of source control

Use environment variables for local development and GitHub Actions secrets for CI. Never paste API tokens into source files, issues, pull requests, screenshots, or test output.

Example local environment:

```bash
export API_BASE_URL="https://api.example.test"
export API_TOKEN="replace-with-a-local-test-token"
```

Use a non-production account and test environment. Do not run write examples against production systems.

## Test strategy

- Prefer local HTTP-server tests for deterministic behavior.
- Use public demo APIs only for clearly labelled smoke examples.
- Assert status, response shape, and important business invariants.
- Avoid retrying requests automatically unless the operation is safe and the retry policy is explicit.
- Bound polling and retries with deadlines.
- Do not log authorization headers or sensitive response data.

## Contributing a guide

A useful guide should solve one specific problem, include a runnable example, explain assumptions, and state whether it requires network access or credentials.
