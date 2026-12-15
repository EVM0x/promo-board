"use client";

/**
 * The component library the model writes in OpenUI Lang.
 *
 * One contract, two readers: the browser renders with this file, and the server
 * prompts the model with the spec generated from it (`npm run generate`).
 * Prop order is the positional argument order, so add new props only at the end.
 */
import { action, createLibrary, defineComponent, useIsStreaming, useTriggerAction } from "@openuidev/react-lang";
import { createContext, useContext, useMemo, useState } from "react";
import { z } from "zod";

/** Set by the host page: where the research data came from. The model never labels this itself. */
export const ResearchMetaContext = createContext<{ dataSource: "monid" | "sample" | "none" | null }>({
  dataSource: null,
});

// ---------- small helpers ----------

function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };
  return { copied, copy };
}

function Stars({ value }: { value: number }) {
  const full = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <span className="stars" aria-label={`${value} out of 5 stars`}>
      {"★★★★★".slice(0, full)}
      <span className="stars-off">{"★★★★★".slice(full)}</span>
    </span>
  );
}

const PLATFORM_LABEL: Record<string, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
  whatsapp: "WhatsApp",
  x: "X",
  google: "Google Maps",
  other: "Web",
};

// ---------- research ----------

const ReviewQuote = defineComponent({
  name: "ReviewQuote",
  description:
    "One customer review quote taken word for word from the research data. Never invent or paraphrase a quote. initials is the reviewer's initials only, as given in the data (e.g. \"R.A.\"). stars is 1 to 5. theme is a 1 to 3 word label of what the quote praises or complains about, e.g. \"Juicy meat\".",
  props: z.object({
    quote: z.string(),
    initials: z.string(),
    stars: z.number(),
    theme: z.string().optional(),
  }),
  component: ({ props }) => (
    <figure className="quote">
      <div className="quote-top">
        <Stars value={props.stars} />
        {props.theme ? <span className="pill pill-soft">{props.theme}</span> : null}
      </div>
      <blockquote>“{props.quote}”</blockquote>
      <figcaption>{props.initials}</figcaption>
    </figure>
  ),
});

const CompetitorRow = defineComponent({
  name: "CompetitorRow",
  description:
    "One nearby competitor from the research data. distance and priceHint are preformatted text (e.g. \"650 m\", \"Rp 25k per 10 skewers\"). rating is 0 to 5. takeaway is one short line on what this means for the user's promo.",
  props: z.object({
    name: z.string(),
    rating: z.number().optional(),
    distance: z.string().optional(),
    priceHint: z.string().optional(),
    takeaway: z.string().optional(),
  }),
  component: ({ props }) => (
    <tr>
      <td className="comp-name">{props.name}</td>
      <td>{typeof props.rating === "number" ? <><Stars value={props.rating} /> <span className="muted">{props.rating.toFixed(1)}</span></> : <span className="muted">n/a</span>}</td>
      <td className="muted">{props.distance ?? ""}</td>
      <td>{props.priceHint ?? ""}</td>
      <td className="comp-take">{props.takeaway ?? ""}</td>
    </tr>
  ),
});

const CompetitorTable = defineComponent({
  name: "CompetitorTable",
  description: "Table of nearby competitors. Use only competitors present in the research data.",
  props: z.object({
    title: z.string(),
    rows: z.array(CompetitorRow.ref),
  }),
  component: ({ props, renderNode }) => (
    <div className="research-block">
      <h4>{props.title}</h4>
      <div className="table-scroll">
        <table className="comp-table">
          <thead>
            <tr>
              <th>Competitor</th>
              <th>Rating</th>
              <th>Distance</th>
              <th>Price</th>
              <th>What it means</th>
            </tr>
          </thead>
          <tbody>{renderNode(props.rows)}</tbody>
        </table>
      </div>
    </div>
  ),
});

const TrendChips = defineComponent({
  name: "TrendChips",
  description:
    "Hashtags or topics that are trending, taken from the research data. tags are written with a leading # when they are hashtags.",
  props: z.object({
    title: z.string(),
    platform: z.enum(["tiktok", "instagram", "google", "mixed"]),
    tags: z.array(z.string()),
  }),
  component: function TrendChipsView({ props }) {
    const { copy, copied } = useCopy();
    return (
      <div className="research-block">
        <div className="block-head">
          <h4>{props.title}</h4>
          <span className="pill">{props.platform === "mixed" ? "TikTok + Instagram" : PLATFORM_LABEL[props.platform]}</span>
        </div>
        <div className="chips">
          {props.tags.map((t) => (
            <button key={t} type="button" className="chip" onClick={() => copy(t)} title="Copy">
              {t}
            </button>
          ))}
        </div>
        {copied ? <span className="toast-inline">Copied</span> : null}
      </div>
    );
  },
});

const InsightNote = defineComponent({
  name: "InsightNote",
  description:
    "One insight drawn from the research. tone: strength (what customers already love), gap (a weakness or what competitors do better), opportunity (an opening the promo should use).",
  props: z.object({
    title: z.string(),
    text: z.string(),
    tone: z.enum(["strength", "gap", "opportunity"]).optional(),
  }),
  component: ({ props }) => (
    <div className={`insight insight-${props.tone ?? "opportunity"}`}>
      <span className="insight-tone">{props.tone ?? "opportunity"}</span>
      <strong>{props.title}</strong>
      <p>{props.text}</p>
    </div>
  ),
});

const ResearchPanel = defineComponent({
  name: "ResearchPanel",
  description:
    "The research the plan is built on: what customers say, nearby competitors and trends. Always the first section. rating is the business's own average rating, reviewCount its number of reviews, both only when the data has them.",
  props: z.object({
    businessName: z.string(),
    headline: z.string(),
    items: z.array(z.union([ReviewQuote.ref, InsightNote.ref, CompetitorTable.ref, TrendChips.ref])),
    rating: z.number().optional(),
    reviewCount: z.number().optional(),
  }),
  component: function ResearchPanelView({ props, renderNode }) {
    const { dataSource } = useContext(ResearchMetaContext);
    return (
      <section className="card span-2 research">
        <header className="card-head">
          <div>
            <span className="eyebrow">Research</span>
            <h3>{props.businessName}</h3>
            <p className="muted">{props.headline}</p>
          </div>
          <div className="research-meta">
            {typeof props.rating === "number" ? (
              <div className="rating-big">
                <span>{props.rating.toFixed(1)}</span>
                <Stars value={props.rating} />
                {typeof props.reviewCount === "number" ? <small>{props.reviewCount.toLocaleString("en-US")} reviews</small> : null}
              </div>
            ) : null}
            {dataSource === "monid" ? (
              <span className="pill pill-live">Live data via Monid</span>
            ) : dataSource === "sample" ? (
              <span className="pill pill-sample">Sample data</span>
            ) : dataSource === "none" ? (
              <span className="pill pill-sample">No research data</span>
            ) : null}
          </div>
        </header>
        <div className="research-grid">{renderNode(props.items)}</div>
      </section>
    );
  },
});

// ---------- plan ----------

const CHANNELS = ["instagram", "tiktok", "whatsapp", "facebook", "google"] as const;

const CalendarDay = defineComponent({
  name: "CalendarDay",
  description:
    "One day of the content calendar. day is a short label like \"Mon\" or \"Day 1\". time is a posting time like \"18:00\". idea is one concrete sentence of what to post.",
  props: z.object({
    day: z.string(),
    channel: z.enum(CHANNELS),
    format: z.enum(["post", "reel", "story", "broadcast", "live", "offer"]),
    idea: z.string(),
    time: z.string().optional(),
  }),
  component: function CalendarDayView({ props }) {
    const [done, setDone] = useState(false);
    return (
      <li className={`day ${done ? "day-done" : ""}`}>
        <div className="day-top">
          <span className="day-label">{props.day}</span>
          {props.time ? <span className="day-time">{props.time}</span> : null}
        </div>
        <div className="day-tags">
          <span className={`pill ch-${props.channel}`}>{PLATFORM_LABEL[props.channel]}</span>
          <span className="pill pill-soft">{props.format}</span>
        </div>
        <p>{props.idea}</p>
        <label className="day-check">
          <input type="checkbox" checked={done} onChange={(e) => setDone(e.target.checked)} />
          Posted
        </label>
      </li>
    );
  },
});

const ContentCalendar = defineComponent({
  name: "ContentCalendar",
  description: "A 7-day content calendar, one CalendarDay per day, in order.",
  props: z.object({
    title: z.string(),
    days: z.array(CalendarDay.ref),
  }),
  component: ({ props, renderNode }) => (
    <section className="card span-2">
      <header className="card-head">
        <div>
          <span className="eyebrow">Content calendar</span>
          <h3>{props.title}</h3>
        </div>
      </header>
      <ol className="calendar">{renderNode(props.days)}</ol>
    </section>
  ),
});

const CaptionCard = defineComponent({
  name: "CaptionCard",
  description:
    "A ready-to-post caption. hook is the first line that stops the scroll. caption is the full text, line breaks allowed as \\n. basedOn names the research fact it uses, e.g. \"Review: 'the sambal is addictive'\" or \"Trend: #kulinerpalembang\"; leave it out when it uses none. Write 2 to 3 CaptionCards for different platforms.",
  props: z.object({
    platform: z.enum(["instagram", "tiktok", "facebook", "whatsapp", "x"]),
    hook: z.string(),
    caption: z.string(),
    hashtags: z.array(z.string()).optional(),
    basedOn: z.string().optional(),
  }),
  component: function CaptionCardView({ props }) {
    const streaming = useIsStreaming();
    const original = useMemo(
      () => `${props.hook}\n\n${props.caption}${props.hashtags?.length ? `\n\n${props.hashtags.join(" ")}` : ""}`,
      [props.hook, props.caption, props.hashtags],
    );
    const [draft, setDraft] = useState<string | null>(null);
    const [editing, setEditing] = useState(false);
    const { copy, copied } = useCopy();
    const text = draft ?? original;
    return (
      <section className="card caption">
        <header className="caption-head">
          <span className={`pill ch-${props.platform}`}>{PLATFORM_LABEL[props.platform]}</span>
          {props.basedOn ? <span className="source">Based on {props.basedOn}</span> : null}
        </header>
        {editing ? (
          <textarea className="caption-edit" value={text} onChange={(e) => setDraft(e.target.value)} rows={9} />
        ) : (
          <div className="caption-body">
            <p className="caption-hook">{props.hook}</p>
            {(draft ? draft.split("\n").slice(1) : props.caption.split("\n")).map((line, i) => (
              <p key={i}>{line}</p>
            ))}
            {!draft && props.hashtags?.length ? <p className="hashtags">{props.hashtags.join(" ")}</p> : null}
          </div>
        )}
        <footer className="card-actions">
          <button type="button" className="btn btn-primary" disabled={streaming} onClick={() => copy(text)}>
            {copied ? "Copied" : "Copy caption"}
          </button>
          <button type="button" className="btn" disabled={streaming} onClick={() => setEditing((v) => !v)}>
            {editing ? "Done" : "Edit"}
          </button>
          {draft !== null ? (
            <button type="button" className="btn btn-ghost" onClick={() => setDraft(null)}>
              Reset
            </button>
          ) : null}
        </footer>
      </section>
    );
  },
});

const PosterPreview = defineComponent({
  name: "PosterPreview",
  description:
    "A square promo poster preview. headline is 2 to 5 words. offer is the deal in a few words. price and oldPrice are preformatted (e.g. \"Rp 20.000\"). badge is a short corner label like \"Weekend only\". theme: ember (warm, grill, night food), fresh (bright, cafe, healthy), night (dark, neon, late hours), pop (playful, colorful, desserts).",
  props: z.object({
    headline: z.string(),
    offer: z.string(),
    price: z.string(),
    oldPrice: z.string().optional(),
    tagline: z.string().optional(),
    cta: z.string().optional(),
    theme: z.enum(["ember", "fresh", "night", "pop"]).optional(),
    badge: z.string().optional(),
  }),
  component: function PosterPreviewView({ props }) {
    const themes = ["ember", "fresh", "night", "pop"] as const;
    const [theme, setTheme] = useState<(typeof themes)[number] | null>(null);
    const active = theme ?? props.theme ?? "ember";
    return (
      <section className="card poster-card">
        <header className="card-head compact">
          <span className="eyebrow">Poster</span>
          <div className="swatches" role="group" aria-label="Poster style">
            {themes.map((t) => (
              <button
                key={t}
                type="button"
                className={`swatch sw-${t} ${active === t ? "on" : ""}`}
                onClick={() => setTheme(t)}
                aria-label={`${t} style`}
                title={`${t} style`}
              />
            ))}
          </div>
        </header>
        <div className={`poster poster-${active}`}>
          {props.badge ? <span className="poster-badge">{props.badge}</span> : null}
          <h2 className="poster-headline">{props.headline}</h2>
          <p className="poster-offer">{props.offer}</p>
          <div className="poster-price">
            {props.oldPrice ? <s>{props.oldPrice}</s> : null}
            <strong>{props.price}</strong>
          </div>
          {props.tagline ? <p className="poster-tagline">{props.tagline}</p> : null}
          {props.cta ? <span className="poster-cta">{props.cta}</span> : null}
        </div>
      </section>
    );
  },
});

const WhatsAppPreview = defineComponent({
  name: "WhatsAppPreview",
  description:
    "A WhatsApp broadcast message to regular customers, shown as a chat bubble. message is the full text with \\n line breaks and *bold* in WhatsApp style. quickReplies are up to 3 short reply buttons, e.g. \"Order now\".",
  props: z.object({
    businessName: z.string(),
    message: z.string(),
    quickReplies: z.array(z.string()).optional(),
  }),
  component: function WhatsAppPreviewView({ props }) {
    const streaming = useIsStreaming();
    const { copy, copied } = useCopy();
    const html = (line: string) =>
      line
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/\*([^*]+)\*/g, "<strong>$1</strong>")
        .replace(/_([^_]+)_/g, "<em>$1</em>");
    return (
      <section className="card wa-card">
        <header className="card-head compact">
          <span className="eyebrow">WhatsApp broadcast</span>
        </header>
        <div className="wa">
          <div className="wa-bar">
            <span className="wa-avatar">{props.businessName.slice(0, 1).toUpperCase()}</span>
            <div>
              <strong>{props.businessName}</strong>
              <small>Business account</small>
            </div>
          </div>
          <div className="wa-chat">
            <div className="wa-bubble">
              {props.message.split("\n").map((line, i) => (
                <p key={i} dangerouslySetInnerHTML={{ __html: html(line) || "&nbsp;" }} />
              ))}
              <span className="wa-time">18:02 ✓✓</span>
            </div>
            {props.quickReplies?.length ? (
              <div className="wa-replies">
                {props.quickReplies.slice(0, 3).map((r) => (
                  <span key={r} className="wa-reply">
                    {r}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
        <footer className="card-actions">
          <button type="button" className="btn btn-primary" disabled={streaming} onClick={() => copy(props.message)}>
            {copied ? "Copied" : "Copy message"}
          </button>
          <a
            className="btn"
            href={`https://wa.me/?text=${encodeURIComponent(props.message)}`}
            target="_blank"
            rel="noreferrer"
          >
            Open in WhatsApp
          </a>
        </footer>
      </section>
    );
  },
});

const BudgetItem = defineComponent({
  name: "BudgetItem",
  description: "One line of the budget. amount is preformatted, e.g. \"Rp 75.000\". note says why.",
  props: z.object({
    label: z.string(),
    amount: z.string(),
    note: z.string().optional(),
    share: z.number().optional(),
  }),
  component: ({ props }) => (
    <li className="budget-item">
      <div className="budget-row">
        <span>{props.label}</span>
        <strong>{props.amount}</strong>
      </div>
      {typeof props.share === "number" ? (
        <div className="bar">
          <span style={{ width: `${Math.max(2, Math.min(100, props.share))}%` }} />
        </div>
      ) : null}
      {props.note ? <small className="muted">{props.note}</small> : null}
    </li>
  ),
});

const BudgetPlan = defineComponent({
  name: "BudgetPlan",
  description:
    "How to spend the user's budget. total is preformatted. Each BudgetItem's share is its percent of the total, 0 to 100, and the items add up to the total. Only include when the user gave a budget.",
  props: z.object({
    total: z.string(),
    items: z.array(BudgetItem.ref),
  }),
  component: ({ props, renderNode }) => (
    <section className="card budget">
      <header className="card-head compact">
        <span className="eyebrow">Budget</span>
        <strong className="budget-total">{props.total}</strong>
      </header>
      <ul>{renderNode(props.items)}</ul>
    </section>
  ),
});

const RefineChip = defineComponent({
  name: "RefineChip",
  description:
    "A one-tap follow-up that asks for a new version, e.g. RefineChip(\"More playful\", @ToAssistant(\"Make the whole campaign more playful and use more emoji\")).",
  props: z.object({
    label: z.string(),
    action: action(),
  }),
  component: function RefineChipView({ props }) {
    const trigger = useTriggerAction();
    const streaming = useIsStreaming();
    return (
      <button type="button" className="chip chip-action" disabled={streaming} onClick={() => trigger(props.label, undefined, props.action)}>
        {props.label}
      </button>
    );
  },
});

const RefineBar = defineComponent({
  name: "RefineBar",
  description:
    "The last section: 3 to 5 RefineChips that change style or make another version (another tone, another offer, another platform focus).",
  props: z.object({
    title: z.string(),
    chips: z.array(RefineChip.ref),
  }),
  component: ({ props, renderNode }) => (
    <section className="card span-2 refine">
      <span className="eyebrow">{props.title}</span>
      <div className="chips">{renderNode(props.chips)}</div>
    </section>
  ),
});

// ---------- root ----------

const PromoBoard = defineComponent({
  name: "PromoBoard",
  description:
    "The whole campaign workspace. title names the campaign, summary is one sentence on the plan and why it should work. sections in this order: ResearchPanel, ContentCalendar, 2 to 3 CaptionCards, PosterPreview, WhatsAppPreview, BudgetPlan (only with a budget), RefineBar.",
  props: z.object({
    title: z.string(),
    summary: z.string(),
    sections: z.array(
      z.union([
        ResearchPanel.ref,
        ContentCalendar.ref,
        CaptionCard.ref,
        PosterPreview.ref,
        WhatsAppPreview.ref,
        BudgetPlan.ref,
        RefineBar.ref,
      ]),
    ),
  }),
  component: ({ props, renderNode }) => (
    <article className="board">
      <header className="board-head">
        <h2>{props.title}</h2>
        <p>{props.summary}</p>
      </header>
      <div className="board-grid">{renderNode(props.sections)}</div>
    </article>
  ),
});

export const library = createLibrary({
  id: "promo-board",
  root: "PromoBoard",
  components: [
    PromoBoard,
    ResearchPanel,
    ReviewQuote,
    InsightNote,
    CompetitorTable,
    CompetitorRow,
    TrendChips,
    ContentCalendar,
    CalendarDay,
    CaptionCard,
    PosterPreview,
    WhatsAppPreview,
    BudgetPlan,
    BudgetItem,
    RefineBar,
    RefineChip,
  ],
  componentGroups: [
    { name: "Layout", components: ["PromoBoard"] },
    {
      name: "Research",
      components: ["ResearchPanel", "ReviewQuote", "InsightNote", "CompetitorTable", "CompetitorRow", "TrendChips"],
      notes: ["Use only facts present in the research data. Never invent reviews, ratings, competitors or prices."],
    },
    {
      name: "Plan",
      components: ["ContentCalendar", "CalendarDay", "CaptionCard", "PosterPreview", "WhatsAppPreview", "BudgetPlan", "BudgetItem"],
    },
    { name: "Follow-ups", components: ["RefineBar", "RefineChip"] },
  ],
});

export default library;
