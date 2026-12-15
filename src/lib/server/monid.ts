/* eslint-disable @typescript-eslint/no-explicit-any -- this file handles untyped JSON from external APIs and model tool calls */
import { config } from "./config";
import { fetchOrExplain } from "./net";

/**
 * Minimal client for Monid's HTTP API (the same endpoints the official
 * @monid-ai/cli uses): discover endpoints, inspect their input, run them.
 */
async function call<T = any>(method: "GET" | "POST", path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const res = await fetchOrExplain("Monid", `${config.monidBaseUrl}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${config.monidKey}`,
      "Content-Type": "application/json",
      "X-Monid-Client": "promo-board",
    },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });
  const raw = await res.text();
  let data: any = null;
  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {}
  // A run that fails at the provider still returns a run body; keep it so the agent can read it.
  if (!res.ok && !(path === "/v1/run" && data && "runId" in data && "status" in data)) {
    const msg = data?.error?.message ?? data?.message ?? `HTTP ${res.status}`;
    throw new Error(`Monid ${path}: ${msg}`);
  }
  return data as T;
}

const TERMINAL = new Set(["COMPLETED", "FAILED", "BLOCKED", "STOPPED", "TIMED_OUT"]);

export interface MonidRun {
  runId: string;
  status: string;
  cost?: { value: number; currency: string } | null;
  providerResponse?: { httpStatus?: number; data?: unknown; error?: unknown } | null;
  output?: unknown;
  [k: string]: unknown;
}

export const monid = {
  discover: (query: string, limit = 6, signal?: AbortSignal) =>
    call<{ results: any[] }>("POST", "/v1/discover", { query, limit }, signal),

  inspect: (provider: string, endpoint: string, signal?: AbortSignal) =>
    call("POST", "/v1/inspect", { provider, endpoint }, signal),

  /** Runs an endpoint and waits for a terminal status (up to timeoutMs). */
  async run(
    provider: string,
    endpoint: string,
    input: { body?: unknown; queryParams?: Record<string, unknown>; pathParams?: Record<string, unknown> },
    opts: { timeoutMs?: number; signal?: AbortSignal } = {},
  ): Promise<MonidRun> {
    const clean: Record<string, unknown> = {};
    if (input.body && typeof input.body === "object" && Object.keys(input.body).length) clean.body = input.body;
    if (input.queryParams && Object.keys(input.queryParams).length) clean.queryParams = input.queryParams;
    if (input.pathParams && Object.keys(input.pathParams).length) clean.pathParams = input.pathParams;
    let run = await call<MonidRun>("POST", "/v1/run", { provider, endpoint, ...(Object.keys(clean).length ? { input: clean } : {}) }, opts.signal);
    const deadline = Date.now() + (opts.timeoutMs ?? 60_000);
    let delay = 800;
    while (!TERMINAL.has(run.status) && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, delay));
      delay = Math.min(delay * 1.5, 4000);
      run = await call<MonidRun>("GET", `/v1/runs/${encodeURIComponent(run.runId)}`, undefined, opts.signal);
    }
    return run;
  },
};
