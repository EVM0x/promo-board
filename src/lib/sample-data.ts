/**
 * Sample data for demo mode, used when MONID_API_KEY or THESYS_API_KEY is missing.
 * Every value here is made up for illustration and is labeled "Sample data" in the UI.
 * With both keys set, the app pulls real reviews, competitors and trends through Monid instead.
 */
import type { Research, TraceStep } from "./types";

export const SAMPLE_RESEARCH: Research = {
  dataSource: "sample",
  business: {
    name: "Taichan Bontet",
    city: "Palembang",
    category: "Sate taichan (grilled chicken skewers with chili sambal)",
    rating: 4.7,
    reviewCount: 318,
    priceHint: "Rp 20.000 to Rp 28.000 per portion",
  },
  reviews: [
    { text: "The sambal is addictive, spicy but fresh with lime. I come back every Friday night.", initials: "R.A.", stars: 5 },
    { text: "Juicy chicken, not dry at all. Queue is long on weekends but worth it.", initials: "M.F.", stars: 5 },
    { text: "Great taste, but parking is hard and I wish they had a family package.", initials: "S.N.", stars: 4 },
    { text: "Cheap and filling, perfect after class. Ask for the extra crispy skin.", initials: "D.W.", stars: 5 },
  ],
  competitors: [
    { name: "Taichan Kilat 88", distance: "650 m", rating: 4.4, reviewCount: 190, priceHint: "Rp 18.000", note: "Cheaper, runs a buy 2 get 1 deal on Wednesdays" },
    { name: "Sate Malam Corner", distance: "1.2 km", rating: 4.2, reviewCount: 95, priceHint: "Rp 22.000", note: "Open later, until 1 AM" },
    { name: "Grill Kampus", distance: "1.8 km", rating: 4.5, reviewCount: 410, priceHint: "Rp 25.000", note: "Strong TikTok presence, student crowd" },
  ],
  trends: [
    { tag: "#kulinerpalembang", platform: "tiktok", note: "Steady, food tours of the city" },
    { tag: "#satetaichan", platform: "tiktok", note: "Close-up grill and sambal shots do well" },
    { tag: "#jajanmalam", platform: "instagram", note: "Late-night snack posts on weekends" },
    { tag: "#pedasmampus", platform: "tiktok", note: "Spicy challenge videos" },
    { tag: "#mukbang", platform: "tiktok" },
  ],
  notes: ["This is sample data for the demo. Add MONID_API_KEY and THESYS_API_KEY for live research."],
};

/** The research trace shown in demo mode. It mirrors the steps of a live run. */
export const SAMPLE_TRACE: Omit<TraceStep, "id">[] = [
  { kind: "plan", label: "Plan research", detail: "Own reviews, 3 nearby competitors, trends in the city" },
  { kind: "discover", label: "Find a Google Maps reviews tool", detail: "Searching the Monid catalog" },
  { kind: "run", label: "Pull Google Maps place and reviews", detail: "Taichan Bontet, Palembang" },
  { kind: "run", label: "Find nearby competitors", detail: "Sate taichan within 2 km" },
  { kind: "discover", label: "Find a TikTok trends tool", detail: "Searching the Monid catalog" },
  { kind: "run", label: "Read trending hashtags", detail: "Food in Palembang, last 7 days" },
  { kind: "submit", label: "Research ready", detail: "4 reviews, 3 competitors, 5 trends" },
];
