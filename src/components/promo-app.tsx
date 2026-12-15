"use client";

import { Renderer, type OpenUIError } from "@openuidev/react-lang";
import { useCallback, useEffect, useRef, useState } from "react";
import { BRAND } from "@/lib/brand";
import { library, ResearchMetaContext } from "@/lib/library";
import type { Research, ResearchEvent, TraceStep } from "@/lib/types";

interface Version {
  id: number;
  label: string;
  program: string;
  instruction?: string;
  error?: string;
}

type Phase = "idle" | "research" | "generate" | "done";

const EXAMPLES = [
  {
    business: "Taichan Bontet, Palembang",
    goal: "Weekend promo for our sate taichan stall, budget Rp 200.000",
  },
  {
    business: "Kopi Teras, Bandung",
    goal: "Get more students in on weekday afternoons, budget Rp 150.000",
  },
  {
    business: "Rosie's Bakery, Austin",
    goal: "Launch our new cinnamon rolls this Saturday, budget $60",
  },
];

const STEP_ICON: Record<TraceStep["kind"], string> = {
  plan: "◎",
  discover: "⌕",
  inspect: "⌗",
  run: "▶",
  submit: "✓",
  info: "i",
  error: "!",
};

export function PromoApp() {
  const [business, setBusiness] = useState(EXAMPLES[0].business);
  const [goal, setGoal] = useState(EXAMPLES[0].goal);
  const [language, setLanguage] = useState<"en" | "id">("en");
  const [phase, setPhase] = useState<Phase>("idle");
  const [steps, setSteps] = useState<TraceStep[]>([]);
  const [research, setResearch] = useState<Research | null>(null);
  const [versions, setVersions] = useState<Version[]>([]);
  const [active, setActive] = useState(0);
  const [streaming, setStreaming] = useState(false);
  const [refineText, setRefineText] = useState("");
  const [status, setStatus] = useState<{ liveGeneration: boolean; liveResearch: boolean; model: string | null } | null>(null);
  const [renderErrors, setRenderErrors] = useState<OpenUIError[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);

  const streamBoard = useCallback(
    async (opts: { research: Research; instruction?: string; previous?: string; label: string }) => {
      const controller = new AbortController();
      abortRef.current = controller;
      const id = Date.now();
      setVersions((v) => {
        const next = [...v, { id, label: opts.label, program: "", instruction: opts.instruction }];
        setActive(next.length - 1);
        return next;
      });
      setPhase("generate");
      setStreaming(true);
      setRenderErrors([]);
      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ goal, business, language, research: opts.research, instruction: opts.instruction, previous: opts.previous }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) {
          const msg = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
          throw new Error(msg.error ?? `HTTP ${res.status}`);
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let text = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          text += decoder.decode(value, { stream: true });
          const errAt = text.indexOf("\u0000ERROR:");
          if (errAt >= 0) {
            const message = text.slice(errAt + 7);
            const program = text.slice(0, errAt);
            setVersions((v) => v.map((x) => (x.id === id ? { ...x, program, error: message } : x)));
            break;
          }
          setVersions((v) => v.map((x) => (x.id === id ? { ...x, program: text } : x)));
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          const message = err instanceof Error ? err.message : String(err);
          setVersions((v) => v.map((x) => (x.id === id ? { ...x, error: message } : x)));
        }
      } finally {
        setStreaming(false);
        setPhase("done");
      }
    },
    [business, goal, language],
  );

  const start = useCallback(async () => {
    if (!goal.trim() || phase === "research" || streaming) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase("research");
    setSteps([]);
    setResearch(null);
    setVersions([]);
    setActive(0);
    let result: Research | null = null;
    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ business, goal }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const msg = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
        throw new Error(msg.error ?? `HTTP ${res.status}`);
      }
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
          if (!line) continue;
          const event = JSON.parse(line) as ResearchEvent;
          if (event.type === "step") setSteps((s) => [...s, event.step]);
          if (event.type === "result") result = event.research;
          if (event.type === "mode" && event.reason) {
            setSteps((s) => [...s, { id: "mode", kind: "info", label: event.reason! }]);
          }
        }
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setSteps((s) => [...s, { id: "err", kind: "error", label: err instanceof Error ? err.message : String(err), ok: false }]);
      setPhase("idle");
      return;
    }
    if (!result) {
      setPhase("idle");
      return;
    }
    setResearch(result);
    window.setTimeout(() => boardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    await streamBoard({ research: result, label: "v1" });
  }, [business, goal, phase, streaming, streamBoard]);

  const refine = useCallback(
    (instruction: string) => {
      const current = versions[active];
      if (!research || !current || streaming || !instruction.trim()) return;
      setRefineText("");
      void streamBoard({ research, instruction: instruction.trim(), previous: current.program, label: `v${versions.length + 1}` });
    },
    [active, research, streamBoard, streaming, versions],
  );

  const stop = () => abortRef.current?.abort();
  const current = versions[active];
  const modeLabel = !status ? "Checking…" : status.liveResearch ? "Live: OpenUI + Monid" : status.liveGeneration ? "Live OpenUI · no Monid key" : "Demo mode";

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden>
            ✦
          </span>
          <div>
            <strong>{BRAND.name}</strong>
            <small>Promo desk for local businesses</small>
          </div>
        </div>
        <div className="topbar-right">
          <span className={`pill ${status?.liveResearch ? "pill-live" : "pill-sample"}`} title={status?.model ? `Model: ${status.model}` : undefined}>
            {modeLabel}
          </span>
          <span className="powered">Built with OpenUI + Monid</span>
        </div>
      </header>

      <main className="main">
        <section className="hero">
          <h1>{BRAND.tagline}</h1>
          <p className="muted">
            It reads your Google Maps reviews, nearby competitors and what is trending, then builds a campaign screen you can copy, edit and post today.
          </p>
        </section>

        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            void start();
          }}
        >
          <label className="field">
            <span>Your business on Google Maps</span>
            <input value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="e.g. Taichan Bontet, Palembang" maxLength={200} />
          </label>
          <label className="field field-wide">
            <span>What do you want to promote?</span>
            <textarea value={goal} onChange={(e) => setGoal(e.target.value)} rows={2} maxLength={1000} placeholder="Weekend promo for our sate taichan, budget Rp 200.000" />
          </label>
          <div className="composer-row">
            <div className="segmented" role="radiogroup" aria-label="Language of the promo content">
              <button type="button" className={language === "en" ? "on" : ""} onClick={() => setLanguage("en")} aria-pressed={language === "en"}>
                English
              </button>
              <button type="button" className={language === "id" ? "on" : ""} onClick={() => setLanguage("id")} aria-pressed={language === "id"}>
                Bahasa Indonesia
              </button>
            </div>
            {phase === "research" || streaming ? (
              <button type="button" className="btn btn-big" onClick={stop}>
                Stop
              </button>
            ) : (
              <button type="submit" className="btn btn-primary btn-big" disabled={!goal.trim()}>
                Build my campaign →
              </button>
            )}
          </div>
          <div className="examples">
            <span className="muted">Try:</span>
            {EXAMPLES.map((ex) => (
              <button
                key={ex.business}
                type="button"
                className="chip"
                onClick={() => {
                  setBusiness(ex.business);
                  setGoal(ex.goal);
                }}
              >
                {ex.business.split(",")[0]}
              </button>
            ))}
          </div>
        </form>

        {steps.length ? (
          <section className={`trace ${phase === "research" ? "trace-live" : ""}`} aria-live="polite">
            <header>
              <span className="eyebrow">Research agent · Monid{status && !status.liveResearch ? " · demo run" : ""}</span>
              {research?.costUsd ? <span className="muted">Spent ${research.costUsd.toFixed(4)}</span> : null}
            </header>
            <ol>
              {steps.map((s) => (
                <li key={s.id} className={`step step-${s.kind} ${s.ok === false ? "step-bad" : ""}`}>
                  <span className="step-icon">{STEP_ICON[s.kind]}</span>
                  <span className="step-label">{s.label}</span>
                  {s.detail ? <span className="step-detail">{s.detail}</span> : null}
                  <span className="step-meta">
                    {s.ms ? `${(s.ms / 1000).toFixed(1)}s` : ""}
                    {s.costUsd ? ` · $${s.costUsd.toFixed(4)}` : ""}
                  </span>
                </li>
              ))}
              {phase === "research" ? (
                <li className="step step-pending">
                  <span className="spinner" />
                  <span className="step-label">Working…</span>
                </li>
              ) : null}
            </ol>
          </section>
        ) : null}

        <div ref={boardRef} />
        {versions.length ? (
          <section className="workspace">
            <div className="versions">
              {versions.map((v, i) => (
                <button key={v.id} type="button" className={`version ${i === active ? "on" : ""}`} onClick={() => setActive(i)} title={v.instruction ?? "First version"}>
                  {v.label}
                  {v.instruction ? <small title={v.instruction}>{shortLabel(v.instruction)}</small> : <small>First draft</small>}
                </button>
              ))}
              {streaming ? <span className="streaming-dot">Streaming UI…</span> : null}
            </div>

            {current?.error ? <div className="error-box">{current.error}</div> : null}

            <ResearchMetaContext.Provider value={{ dataSource: research?.dataSource ?? null }}>
              <Renderer
                key={current?.id}
                response={current?.program ?? null}
                library={library}
                isStreaming={streaming && active === versions.length - 1}
                onError={setRenderErrors}
                onAction={(event) => {
                  if (event.type === "continue_conversation") {
                    const params = (event.params ?? {}) as { message?: string };
                    refine(params.message || event.humanFriendlyMessage || "Make another version");
                  }
                }}
              />
            </ResearchMetaContext.Provider>

            {!streaming && !current?.error && renderErrors.filter((e) => e.severity !== "warning").length ? (
              <details className="render-errors">
                <summary>{renderErrors.length} part(s) of this answer could not be drawn</summary>
                <ul>
                  {renderErrors.map((e, i) => (
                    <li key={i}>
                      {e.code}: {e.message}
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}

            <form
              className="refine-input"
              onSubmit={(e) => {
                e.preventDefault();
                refine(refineText);
              }}
            >
              <input
                value={refineText}
                onChange={(e) => setRefineText(e.target.value)}
                placeholder="Ask for changes: “cheaper offer”, “more TikTok”, “for Ramadan”…"
                disabled={streaming}
                maxLength={500}
              />
              <button type="submit" className="btn btn-primary" disabled={streaming || !refineText.trim()}>
                New version
              </button>
            </form>
          </section>
        ) : null}
      </main>

      <footer className="foot">
        <span>
          {BRAND.name} · generative UI with OpenUI Lang · research through Monid
        </span>
      </footer>
    </div>
  );
}

function shortLabel(text: string, max = 28) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${(space > 12 ? cut.slice(0, space) : cut).replace(/[\s,.;:]+$/, "")}…`;
}
