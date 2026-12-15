import { fetchOrExplain } from "./net";
import { config } from "./config";

export interface GatewayMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: { id: string; type: "function"; function: { name: string; arguments: string } }[];
  tool_call_id?: string;
}

export interface GatewayTool {
  type: "function";
  function: { name: string; description: string; parameters: Record<string, unknown> };
}

/** Turns a Gateway error body into a readable message, keeping Gateway's own wording. */
async function gatewayError(res: Response): Promise<Error> {
  const raw = await res.text().catch(() => "");
  try {
    const data = JSON.parse(raw);
    const msg = data?.error?.message ?? data?.message;
    if (msg) return new Error(`OpenUI Gateway (${res.status}): ${msg}`);
  } catch {}
  return new Error(`OpenUI Gateway returned HTTP ${res.status}`);
}

/** One non-streaming chat completion, used by the research agent for tool calls. */
export async function chatOnce(body: { model: string; messages: GatewayMessage[]; tools?: GatewayTool[]; temperature?: number }, signal?: AbortSignal) {
  const res = await fetchOrExplain("OpenUI Gateway", `${config.gatewayBaseUrl}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.thesysKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, stream: false }),
    signal,
  });
  if (!res.ok) throw await gatewayError(res);
  const data = await res.json();
  if (data?.error) throw new Error(`OpenUI Gateway: ${data.error.message ?? "request failed"}`);
  return data.choices?.[0]?.message as GatewayMessage;
}

/** Streams the text deltas of a chat completion. */
export async function* chatStream(body: { model: string; messages: GatewayMessage[]; temperature?: number }, signal?: AbortSignal): AsyncGenerator<string> {
  const res = await fetchOrExplain("OpenUI Gateway", `${config.gatewayBaseUrl}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.thesysKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, stream: true }),
    signal,
  });
  if (!res.ok || !res.body) throw await gatewayError(res);
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let idx;
    while ((idx = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      let chunk;
      try {
        chunk = JSON.parse(payload);
      } catch {
        continue;
      }
      if (chunk?.error) throw new Error(`OpenUI Gateway: ${chunk.error.message ?? "stream failed"}`);
      const text = chunk?.choices?.[0]?.delta?.content;
      if (typeof text === "string" && text) yield text;
    }
  }
}
