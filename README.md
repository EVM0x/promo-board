# Stallfront

**Type what you want to promote. Get a ready-to-post campaign, not a wall of text.**

**Live app:** https://stallfront.vercel.app

Stallfront is an AI promo desk for small local businesses: a sate stall, a corner café, a neighborhood bakery.
The owner types one line ("weekend promo for our sate stall, budget Rp 200.000") and gets back a working campaign screen,
built live with [OpenUI](https://www.openui.com) and grounded in real data pulled through [Monid](https://monid.ai):

- **What customers already say**: real Google Maps review quotes, with reviewer initials only
- **Who is nearby**: a competitor table with rating, distance, price and what it means for you
- **What is trending**: hashtag chips you can tap to copy
- **A 7-day content calendar** with channel, format and time, and a "Posted" checkbox per day
- **Copy-ready captions**, each labeled with the review or insight it came from
- **A price poster** with four style themes
- **A WhatsApp broadcast** preview with one-tap copy and "Open in WhatsApp"
- **A budget split** that adds up to what the owner said they can spend
- **"Try another version" chips** and a free-text box that rebuild the whole screen as v2, v3, …

![Start screen](docs/screenshots/01-start.png)
![Research grounded in real reviews](docs/screenshots/02-research.png)
![Calendar and captions](docs/screenshots/03-calendar-captions.png)
![Poster and WhatsApp broadcast](docs/screenshots/04-poster-whatsapp.png)

## Why a screen and not a chat reply

Ask a chatbot for a promo plan and you get 900 words to scroll, copy and reformat.
A small business owner wants the opposite: something they can tick off, copy into Instagram and send on WhatsApp in the next ten minutes.
Stallfront answers with UI instead of prose. Every reply is a full OpenUI Lang program that the browser renders while it streams.

## How it works

```
owner's line ──► /api/research ──► research agent (LLM + Monid tools) ──► Research JSON
                                     discover → inspect → run → submit      (reviews, competitors, trends)
                         │
                         ▼
             /api/generate ──► OpenUI Gateway, system prompt from our component library
                                     │  streams OpenUI Lang
                                     ▼
             <Renderer library={promoLibrary} /> ──► live campaign screen
                                     │  refine chip / "New version"
                                     └──► /api/generate again with the previous program → v2, v3…
```

1. **Research with Monid** (`src/lib/server/research-agent.ts`). A small tool-calling agent gets four tools:
   `monid_discover` (find a provider in the Monid catalog, e.g. Google Maps places and reviews, TikTok or Instagram hashtags),
   `monid_inspect` (read its input schema), `monid_run` (call it, pay per call) and `submit_research`.
   Runs are hard-capped (`MONID_MAX_RUNS`, default 6) and their cost is summed and shown in the research trace.
   Reviewer names are turned into initials before anything reaches the screen.
2. **Generative UI with OpenUI** (`src/lib/library.tsx`). Sixteen custom components (`ResearchPanel`, `ReviewQuote`,
   `CompetitorTable`, `TrendChips`, `ContentCalendar`, `CaptionCard`, `PosterPreview`, `WhatsAppPreview`, `BudgetPlan`,
   `RefineBar`, …) are defined with `defineComponent` and zod. `openui generate` turns them into the spec the system prompt is built from.
   Rules in `src/lib/prompt-options.ts` keep the model honest: quote reviews word for word, label each caption with its source,
   exactly 7 calendar days, budget lines that sum to the total.
3. **Refinement as actions.** `RefineChip` carries an OpenUI `@ToAssistant` action. Pressing it sends the instruction plus the
   previous program back to the model, which answers with a complete new board, kept as a new version tab.

## Run it

Requires Node 20+.

```bash
npm install
npm run dev        # http://localhost:3000
```

With no keys the app runs in **demo mode**: the research trace and the campaign stream from built-in sample data for
Taichan Bontet, a sate stall in Palembang (clearly marked "Sample data"), so you can try the whole flow offline.

### Live mode

Copy `.env.example` to `.env.local` and fill in your own keys, or add them as environment variables on Vercel ([steps](docs/DEPLOY-VERCEL.md)). Keys are read on the server only and never sent to the browser.

| Variable | What it does |
| --- | --- |
| `THESYS_API_KEY` | OpenUI Gateway key. Turns on live generation. Create one with `npm run generate:apiKey` |
| `MONID_API_KEY` | Monid key from app.monid.ai. Turns on live research (needs `THESYS_API_KEY` too) |
| `OPENUI_MODEL` | Optional. Gateway model that writes the board (default `google/gemini-4-hydrogen-free`) |
| `RESEARCH_MODEL` | Optional. Model for the research agent, must support tool calling |
| `MONID_MAX_RUNS` | Optional. Hard cap on paid Monid calls per research (default 6) |
| `DEMO_MODE` | Optional. Set to `1` to force demo mode, e.g. while recording |

The badge in the top bar shows the mode: **Demo mode**, **Live OpenUI · no Monid key**, or **Live: OpenUI + Monid**.
If a live research run fails, the app says so in the trace and carries on without research data, so the board never shows
someone else's reviews. If the OpenUI Gateway can't be reached, the screen says so in plain words and you can press Build again.

With only `THESYS_API_KEY` set, the board is generated live but without Monid research (the badge says so).
With only `MONID_API_KEY` set, the app stays in demo mode, because the research agent itself runs on the OpenUI Gateway.

## Project layout

```
src/app/page.tsx                 page shell
src/components/promo-app.tsx     composer, research trace, versions, renderer
src/lib/library.tsx              OpenUI component library (the UI the model can use)
src/lib/prompt-options.ts        prompt rules and example program
src/lib/server/research-agent.ts Monid research agent
src/lib/server/monid.ts          Monid HTTP client (discover, inspect, run)
src/lib/server/gateway.ts        OpenUI Gateway client (OpenAI-compatible)
src/app/api/research/route.ts    NDJSON research stream
src/app/api/generate/route.ts    OpenUI Lang stream
src/lib/sample-data.ts           demo research
src/lib/demo-programs.ts         demo boards
```

## Built for

[Burn The Chat](https://www.burnthechat.com), the OpenUI generative UI buildathon. Application track.

## License

MIT
