export interface ApiConfig {
  baseUrl: string;
  timeout?: number;
  token?: string;
}

export function loadApiConfig(env: NodeJS.ProcessEnv = process.env): ApiConfig {
  const baseUrl = env.API_BASE_URL;
  if (!baseUrl) throw new Error("API_BASE_URL is required.");
  const timeout = env.API_TIMEOUT ? Number(env.API_TIMEOUT) : undefined;
  if (timeout !== undefined && (!Number.isFinite(timeout) || timeout <= 0)) {
    throw new Error("API_TIMEOUT must be a positive number.");
  }
  return {
    baseUrl,
    ...(timeout === undefined ? {} : { timeout }),
    ...(env.API_TOKEN ? { token: env.API_TOKEN } : {})
  };
}

export function authHeaders(token?: string): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}
