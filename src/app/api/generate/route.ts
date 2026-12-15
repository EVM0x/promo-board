import { generateSystemPrompt, type LibrarySpec } from "@openuidev/lang-core";
import spec from "@/generated/spec.json";
import { promptOptions } from "@/lib/prompt-options";
import { config, liveGeneration } from "@/lib/server/config";
import { chatStream, type GatewayMessage } from "@/lib/server/gateway";
import { pickDemoProgram } from "@/lib/demo-programs";
import type { Research } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 300;

const systemPrompt = generateSystemPrompt({ cloud: true, library: spec as unknown as LibrarySpec, promptOptions });

const LANG: Record<string, string> = { en: "English", id: "Bahasa Indonesia" };

function briefMessage(goal: string, business: string, language: string, research: Research) {
  return [
    `What I want to promote: ${goal}`,
    business ? `My business: ${business}` : null,
    `Write the promo content in: ${LANG[language] ?? "English"}`,
    "",
    `Research data (${research.dataSource === "monid" ? "live, pulled through Monid" : research.dataSource === "none" ? "none available: leave out ResearchPanel, do not invent reviews, competitors or trends, and do not set basedOn" : "sample data for a demo"}), JSON:`,
    JSON.stringify(research),
  ]
    .filter((l) => l !== null)
    .join("\n");
}

/** Streams the board as plain OpenUI Lang text. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const goal = String(body?.goal ?? "").slice(0, 1000).trim();
  const business = String(body?.business ?? "").slice(0, 200).trim();
  const language = body?.language === "id" ? "id" : "en";
  const research = body?.research as Research | undefined;
  // The board being refined, as the OpenUI Lang it was generated as.
  const previous = typeof body?.previous === "string" ? body.previous.slice(0, 30000) : "";
  const instruction = typeof body?.instruction === "string" ? body.instruction.slice(0, 500) : undefined;
  if (!goal || !research) return Response.json({ error: "Missing goal or research." }, { status: 400 });

  const encoder = new TextEncoder();
  const headers = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache", "X-Promo-Mode": liveGeneration() ? "live" : "demo" };

  if (!liveGeneration()) {
    const program = pickDemoProgram({ language, turn: previous ? 1 : 0, instruction });
    const stream = new ReadableStream({
      async start(controller) {
        let i = 0;
        while (i < program.length) {
          if (request.signal.aborted) break;
          const size = 14 + Math.floor(Math.random() * 18);
          controller.enqueue(encoder.encode(program.slice(i, i + size)));
          i += size;
          await new Promise((r) => setTimeout(r, 22));
        }
        controller.close();
      },
    });
    return new Response(stream, { headers });
  }

  const messages: GatewayMessage[] = [
    { role: "system", content: systemPrompt },
    { role: "user", content: briefMessage(goal, business, language, research) },
  ];
  if (previous && instruction) {
    messages.push({ role: "assistant", content: previous }, { role: "user", content: instruction });
  }

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const text of chatStream({ model: config.model, messages, temperature: 0.7 }, request.signal)) {
          controller.enqueue(encoder.encode(text));
        }
        controller.close();
      } catch (err) {
        if (request.signal.aborted) return controller.close();
        // Send the error as a marker line the client shows instead of rendering.
        controller.enqueue(encoder.encode(`\n\u0000ERROR:${err instanceof Error ? err.message : String(err)}`));
        controller.close();
      }
    },
  });
  return new Response(stream, { headers });
}
