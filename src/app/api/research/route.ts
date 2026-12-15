import { config, liveResearch } from "@/lib/server/config";
import { runResearchAgent } from "@/lib/server/research-agent";
import { SAMPLE_RESEARCH, SAMPLE_TRACE } from "@/lib/sample-data";
import type { ResearchEvent, TraceStep } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 300;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Streams research progress as newline-delimited JSON, then the research result. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const business = String(body?.business ?? "").slice(0, 200).trim();
  const goal = String(body?.goal ?? "").slice(0, 1000).trim();
  if (!goal) return Response.json({ error: "Tell me what you want to promote." }, { status: 400 });

  const encoder = new TextEncoder();
  let n = 0;
  const stream = new ReadableStream({
    async start(controller) {
      const send = (e: ResearchEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`));
      const step = (s: Omit<TraceStep, "id">) => send({ type: "step", step: { id: `s${++n}`, ...s } });
      const live = liveResearch() && Boolean(business);
      send({
        type: "mode",
        live,
        reason: live
          ? undefined
          : !config.thesysKey || config.forceDemo
            ? "Demo mode: no THESYS_API_KEY"
            : !config.monidKey
              ? "No MONID_API_KEY, using sample research"
              : "No business name given, using sample research",
      });
      try {
        if (live) {
          try {
            const research = await runResearchAgent({ business, goal }, { onStep: step }, request.signal);
            send({ type: "result", research });
          } catch (err) {
            if (request.signal.aborted) throw err;
            step({ kind: "error", label: "Live research failed", detail: err instanceof Error ? err.message.slice(0, 200) : String(err), ok: false });
            step({ kind: "info", label: "Falling back to sample data" });
            send({ type: "result", research: SAMPLE_RESEARCH });
          }
        } else {
          for (const s of SAMPLE_TRACE) {
            await sleep(s.kind === "run" ? 750 : 450);
            step(s);
          }
          send({ type: "result", research: SAMPLE_RESEARCH });
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-cache" } });
}
