import type { APIRequestContext, APIResponse } from "@playwright/test";

// Derive the options type from the public APIRequestContext method signature.
// This avoids importing Playwright's internal, non-exported request option types.
export type ApiRequestOptions = NonNullable<Parameters<APIRequestContext["get"]>[1]>;

/** Thin, composable wrapper around Playwright's APIRequestContext. */
export class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly baseUrl = ""
  ) {}

  private resolveUrl(path: string): string {
    if (/^https?:\/\//i.test(path)) return path;
    if (!this.baseUrl) throw new Error("A baseUrl is required when using relative API paths.");
    return `${this.baseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
  }

  get(path: string, options?: ApiRequestOptions): Promise<APIResponse> {
    return this.request.get(this.resolveUrl(path), options);
  }

  post(path: string, data?: unknown, options?: ApiRequestOptions): Promise<APIResponse> {
    return this.request.post(this.resolveUrl(path), { ...options, data });
  }

  put(path: string, data?: unknown, options?: ApiRequestOptions): Promise<APIResponse> {
    return this.request.put(this.resolveUrl(path), { ...options, data });
  }

  patch(path: string, data?: unknown, options?: ApiRequestOptions): Promise<APIResponse> {
    return this.request.patch(this.resolveUrl(path), { ...options, data });
  }

  delete(path: string, options?: ApiRequestOptions): Promise<APIResponse> {
    return this.request.delete(this.resolveUrl(path), options);
  }

  async getJson<T>(path: string, options?: ApiRequestOptions): Promise<T> {
    const response = await this.get(path, options);
    if (!response.ok()) throw new ApiError(response);
    return response.json() as Promise<T>;
  }

  async postJson<T>(path: string, data?: unknown, options?: ApiRequestOptions): Promise<T> {
    const response = await this.post(path, data, options);
    if (!response.ok()) throw new ApiError(response);
    return response.json() as Promise<T>;
  }
}

export class ApiError extends Error {
  readonly status: number;
  readonly statusText: string;
  readonly url: string;

  constructor(response: APIResponse) {
    super(`API request failed: HTTP ${response.status()} ${response.statusText()} (${response.url()})`);
    this.name = "ApiError";
    this.status = response.status();
    this.statusText = response.statusText();
    this.url = response.url();
  }
}
