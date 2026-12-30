export interface PollOptions<T> {
  /** Maximum time to wait before failing. Defaults to 5 seconds. */
  timeoutMs?: number;
  /** Delay between probes. Defaults to 250 milliseconds. */
  intervalMs?: number;
  /** Condition that indicates the desired state has been reached. */
  predicate: (value: T) => boolean;
  /** Optional custom timeout message. */
  timeoutMessage?: string;
  /** Optional signal to cancel polling. */
  signal?: AbortSignal;
}

export class PollTimeoutError extends Error {
  constructor(readonly timeoutMs: number, message = `Condition was not met within ${timeoutMs}ms.`) {
    super(message);
    this.name = "PollTimeoutError";
  }
}

/**
 * Repeatedly executes an asynchronous probe until its result satisfies a predicate.
 * Useful for APIs where a write is eventually visible to subsequent reads.
 */
export async function pollUntil<T>(
  probe: () => Promise<T>,
  options: PollOptions<T>
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? 5_000;
  const intervalMs = options.intervalMs ?? 250;

  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new RangeError("timeoutMs must be a positive number.");
  }
  if (!Number.isFinite(intervalMs) || intervalMs <= 0) {
    throw new RangeError("intervalMs must be a positive number.");
  }

  const startedAt = Date.now();
  let lastValue: T | undefined;

  while (true) {
    if (options.signal?.aborted) {
      throw options.signal.reason ?? new Error("Polling was aborted.");
    }

    lastValue = await probe();
    if (options.predicate(lastValue)) return lastValue;

    const elapsed = Date.now() - startedAt;
    const remaining = timeoutMs - elapsed;
    if (remaining <= 0) {
      throw new PollTimeoutError(
        timeoutMs,
        options.timeoutMessage ?? `Condition was not met within ${timeoutMs}ms.`
      );
    }

    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        options.signal?.removeEventListener("abort", onAbort);
        resolve();
      }, Math.min(intervalMs, remaining));

      const onAbort = () => {
        clearTimeout(timer);
        options.signal?.removeEventListener("abort", onAbort);
        reject(options.signal?.reason ?? new Error("Polling was aborted."));
      };

      options.signal?.addEventListener("abort", onAbort, { once: true });
    });
  }
}
