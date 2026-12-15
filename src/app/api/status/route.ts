import { config, liveGeneration, liveResearch } from "@/lib/server/config";

export const dynamic = "force-dynamic";

/** Tells the page which parts run live. Never returns key values. */
export function GET() {
  return Response.json({ liveGeneration: liveGeneration(), liveResearch: liveResearch(), model: liveGeneration() ? config.model : null });
}
