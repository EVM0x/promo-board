/** Normalized research data, the same shape for live Monid data and sample data. */
export type DataSource = "monid" | "sample" | "none";

export interface ReviewItem {
  text: string;
  /** Reviewer initials only, never a full name. */
  initials: string;
  stars: number;
}

export interface CompetitorItem {
  name: string;
  distance?: string;
  rating?: number;
  reviewCount?: number;
  priceHint?: string;
  note?: string;
}

export interface TrendItem {
  tag: string;
  platform: "tiktok" | "instagram" | "google" | "other";
  note?: string;
}

export interface Research {
  dataSource: DataSource;
  business: {
    name: string;
    city?: string;
    category?: string;
    rating?: number;
    reviewCount?: number;
    address?: string;
    priceHint?: string;
  };
  reviews: ReviewItem[];
  competitors: CompetitorItem[];
  trends: TrendItem[];
  /** Short plain-language notes about gaps or caveats in the data. */
  notes: string[];
  /** Total Monid spend for this research, in USD, when known. */
  costUsd?: number;
}

export type TraceKind = "plan" | "discover" | "inspect" | "run" | "submit" | "info" | "error";

export interface TraceStep {
  id: string;
  kind: TraceKind;
  label: string;
  detail?: string;
  costUsd?: number;
  ms?: number;
  ok?: boolean;
}

/** Events streamed by /api/research as newline-delimited JSON. */
export type ResearchEvent =
  | { type: "mode"; live: boolean; reason?: string }
  | { type: "step"; step: TraceStep }
  | { type: "result"; research: Research }
  /** Keeps idle connections open during long Monid runs; ignored by the client. */
  | { type: "ping" };

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}
