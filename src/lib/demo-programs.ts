/**
 * Canned OpenUI Lang answers for demo mode (no THESYS_API_KEY). They are streamed
 * through the same parser and renderer as live model output, so the demo shows the
 * real OpenUI pipeline. All facts come from the sample research in sample-data.ts.
 */

const research = `research = ResearchPanel("Taichan Bontet", "Customers come back for the sambal and juicy chicken; the gap is families and weekday traffic.", [q1, q2, q3, n1, n2, comp, trends], 4.7, 318)
q1 = ReviewQuote("The sambal is addictive, spicy but fresh with lime. I come back every Friday night.", "R.A.", 5, "Signature sambal")
q2 = ReviewQuote("Juicy chicken, not dry at all. Queue is long on weekends but worth it.", "M.F.", 5, "Juicy meat")
q3 = ReviewQuote("Great taste, but parking is hard and I wish they had a family package.", "S.N.", 4, "Wants family pack")
n1 = InsightNote("Sell the sambal", "Two of four reviews name the sambal first. Make it the hero of every post.", "strength")
n2 = InsightNote("Family package gap", "A reviewer asks for it and no competitor nearby offers one.", "opportunity")
comp = CompetitorTable("Within 2 km", [c1, c2, c3])
c1 = CompetitorRow("Taichan Kilat 88", 4.4, "650 m", "Rp 18.000", "Cheaper on Wednesdays, so don't fight on price midweek")
c2 = CompetitorRow("Sate Malam Corner", 4.2, "1.2 km", "Rp 22.000", "Open until 1 AM, late crowd")
c3 = CompetitorRow("Grill Kampus", 4.5, "1.8 km", "Rp 25.000", "Owns TikTok, so post reels, not just photos")
trends = TrendChips("Trending this week", "mixed", ["#kulinerpalembang", "#satetaichan", "#jajanmalam", "#pedasmampus"])`;

export const DEMO_PROGRAM_EN = `root = PromoBoard("Weekend Sambal Fest", "Turn the sambal everyone already raves about into a weekend family deal, pushed on TikTok and WhatsApp for under Rp 200.000.", [research, cal, cap1, cap2, cap3, poster, wa, budget, refine])
${research}
cal = ContentCalendar("7 days to a full weekend", [d1, d2, d3, d4, d5, d6, d7])
d1 = CalendarDay("Mon", "tiktok", "reel", "15s close-up: sambal poured over skewers fresh off the grill", "19:00")
d2 = CalendarDay("Tue", "instagram", "post", "Carousel of the 3 best reviews over photos of the stall", "12:00")
d3 = CalendarDay("Wed", "instagram", "story", "Poll: how spicy can you go? Level 1 to 5", "17:30")
d4 = CalendarDay("Thu", "whatsapp", "broadcast", "Announce the Family Pack to regulars, valid Fri to Sun", "10:00")
d5 = CalendarDay("Fri", "tiktok", "reel", "Spicy challenge with two regulars, tag #pedasmampus", "18:30")
d6 = CalendarDay("Sat", "instagram", "offer", "Story countdown: Family Pack, today and tomorrow only", "16:00")
d7 = CalendarDay("Sun", "google", "post", "Ask happy families for a Google Maps review at the table", "20:00")
cap1 = CaptionCard("tiktok", "People cross Palembang for this sambal 🔥", "Fresh off the grill, juicy, and that lime sambal.\\nThis weekend: Family Pack 30 skewers for Rp 65.000.", ["#satetaichan", "#kulinerpalembang", "#pedasmampus"], "Review: 'The sambal is addictive'")
cap2 = CaptionCard("instagram", "You asked for a family package. Here it is.", "30 juicy taichan skewers, 3 sambal levels, rice for four.\\nRp 65.000, Friday to Sunday only.\\nCome early, the queue is real.", ["#jajanmalam", "#kulinerpalembang"], "Review: 'I wish they had a family package'")
cap3 = CaptionCard("whatsapp", "Weekend plan sorted.", "Family Pack is back Fri to Sun: 30 skewers + rice for 4, Rp 65.000. Reply to order ahead and skip the queue.", null, "Competitor gap: no family pack nearby")
poster = PosterPreview("Weekend Sambal Fest", "Family Pack · 30 skewers + rice for 4", "Rp 65.000", "Rp 84.000", "Juicy chicken, legendary sambal", "Order on WhatsApp", "ember", "Fri to Sun")
wa = WhatsAppPreview("Taichan Bontet", "Hi! 🔥 *Weekend Sambal Fest* starts Friday.\\n\\n*Family Pack*: 30 taichan skewers + rice for 4\\nOnly *Rp 65.000* (usually Rp 84.000)\\n\\nReply *ORDER* to book a pickup time and skip the queue.", ["ORDER", "See menu", "Directions"])
budget = BudgetPlan("Rp 200.000", [b1, b2, b3, b4])
b1 = BudgetItem("TikTok promote for the Friday reel", "Rp 80.000", "Boost the spicy challenge to people within 5 km", 40)
b2 = BudgetItem("Instagram story ads, Sat", "Rp 50.000", "Countdown story to families nearby", 25)
b3 = BudgetItem("Printed poster and table cards", "Rp 40.000", "A3 poster plus 10 table cards asking for reviews", 20)
b4 = BudgetItem("Free extra sambal for reviewers", "Rp 30.000", "Thank-you for Google Maps reviews on Sunday", 15)
refine = RefineBar("Try another version", [r1, r2, r3, r4])
r1 = RefineChip("More playful", @ToAssistant("Make the whole campaign more playful and use more emoji"))
r2 = RefineChip("Student deal", @ToAssistant("Make another version aimed at students after class, with a cheaper offer"))
r3 = RefineChip("In Indonesian", @ToAssistant("Rewrite all promo content in Bahasa Indonesia"))
r4 = RefineChip("Weekday traffic", @ToAssistant("Make a version that brings customers on Monday to Thursday"))`;

export const DEMO_PROGRAM_ID = `root = PromoBoard("Weekend Sambal Fest", "Sambal that customers already love becomes a weekend family deal, pushed on TikTok and WhatsApp for under Rp 200.000. Promo content in Bahasa Indonesia.", [research, cal, cap1, cap2, cap3, poster, wa, budget, refine])
${research}
cal = ContentCalendar("7 hari menuju weekend ramai", [d1, d2, d3, d4, d5, d6, d7])
d1 = CalendarDay("Sen", "tiktok", "reel", "Video 15 detik: sambal disiram ke sate yang baru diangkat dari panggangan", "19:00")
d2 = CalendarDay("Sel", "instagram", "post", "Carousel 3 ulasan terbaik di atas foto gerobak", "12:00")
d3 = CalendarDay("Rab", "instagram", "story", "Polling: kuat pedas level berapa? 1 sampai 5", "17:30")
d4 = CalendarDay("Kam", "whatsapp", "broadcast", "Umumkan Paket Keluarga ke pelanggan setia, berlaku Jumat sampai Minggu", "10:00")
d5 = CalendarDay("Jum", "tiktok", "reel", "Tantangan pedas bareng dua pelanggan, pakai #pedasmampus", "18:30")
d6 = CalendarDay("Sab", "instagram", "offer", "Countdown di story: Paket Keluarga tinggal hari ini dan besok", "16:00")
d7 = CalendarDay("Min", "google", "post", "Minta keluarga yang puas kasih ulasan di Google Maps", "20:00")
cap1 = CaptionCard("tiktok", "Sambal yang bikin orang Palembang rela antre 🔥", "Baru diangkat dari panggangan, juicy, plus sambal jeruk nipis andalan.\\nWeekend ini: Paket Keluarga 30 tusuk cuma Rp 65.000.", ["#satetaichan", "#kulinerpalembang", "#pedasmampus"], "Review: 'The sambal is addictive'")
cap2 = CaptionCard("instagram", "Kalian minta paket keluarga. Ini dia.", "30 tusuk taichan juicy, 3 level sambal, nasi untuk 4 orang.\\nRp 65.000, khusus Jumat sampai Minggu.\\nDatang lebih awal ya, antreannya beneran panjang.", ["#jajanmalam", "#kulinerpalembang"], "Review: 'I wish they had a family package'")
cap3 = CaptionCard("whatsapp", "Rencana weekend beres.", "Paket Keluarga balik lagi Jumat sampai Minggu: 30 tusuk + nasi 4 porsi, Rp 65.000. Balas chat ini buat pesan duluan dan nggak perlu antre.", null, "Competitor gap: no family pack nearby")
poster = PosterPreview("Weekend Sambal Fest", "Paket Keluarga · 30 tusuk + nasi 4 porsi", "Rp 65.000", "Rp 84.000", "Ayam juicy, sambal legendaris", "Pesan lewat WhatsApp", "ember", "Jumat-Minggu")
wa = WhatsAppPreview("Taichan Bontet", "Halo! 🔥 *Weekend Sambal Fest* mulai Jumat.\\n\\n*Paket Keluarga*: 30 tusuk taichan + nasi 4 porsi\\nCuma *Rp 65.000* (biasanya Rp 84.000)\\n\\nBalas *PESAN* buat booking jam ambil dan skip antrean.", ["PESAN", "Lihat menu", "Lokasi"])
budget = BudgetPlan("Rp 200.000", [b1, b2, b3, b4])
b1 = BudgetItem("TikTok promote untuk reel Jumat", "Rp 80.000", "Boost tantangan pedas ke orang dalam radius 5 km", 40)
b2 = BudgetItem("Iklan story Instagram, Sabtu", "Rp 50.000", "Story countdown ke keluarga di sekitar", 25)
b3 = BudgetItem("Poster cetak dan kartu meja", "Rp 40.000", "Poster A3 dan 10 kartu meja ajakan kasih ulasan", 20)
b4 = BudgetItem("Sambal ekstra gratis untuk yang kasih ulasan", "Rp 30.000", "Ucapan terima kasih untuk ulasan Google Maps hari Minggu", 15)
refine = RefineBar("Try another version", [r1, r2, r3])
r1 = RefineChip("More playful", @ToAssistant("Make the whole campaign more playful and use more emoji"))
r2 = RefineChip("In English", @ToAssistant("Rewrite all promo content in English"))
r3 = RefineChip("Weekday traffic", @ToAssistant("Make a version that brings customers on Monday to Thursday"))`;

export const DEMO_PROGRAM_PLAYFUL = `root = PromoBoard("Spicy Level Showdown 🌶️", "A playful weekend challenge built on the sambal fans and the #pedasmampus trend: beat level 5, get your name on the wall.", [research, cal, cap1, cap2, poster, wa, budget, refine])
${research}
cal = ContentCalendar("7 days of sambal chaos", [d1, d2, d3, d4, d5, d6, d7])
d1 = CalendarDay("Mon", "tiktok", "reel", "Teaser: the grill master tastes level 5 and goes silent 😶", "19:00")
d2 = CalendarDay("Tue", "instagram", "story", "Quiz: which sambal level are you? 5 personalities", "12:00")
d3 = CalendarDay("Wed", "tiktok", "reel", "Duet challenge: react to someone eating level 5", "18:00")
d4 = CalendarDay("Thu", "whatsapp", "broadcast", "Invite regulars to the Saturday showdown, free drink for joiners", "10:00")
d5 = CalendarDay("Fri", "instagram", "post", "The Wall of Fame goes up, empty and waiting", "17:00")
d6 = CalendarDay("Sat", "tiktok", "live", "Live showdown at the stall from 19:00", "19:00")
d7 = CalendarDay("Sun", "instagram", "post", "Winners on the Wall of Fame + ask for Maps reviews", "15:00")
cap1 = CaptionCard("tiktok", "Level 5 sambal. 10 skewers. 60 seconds. You in? 🌶️😭", "Beat it and your photo goes on our Wall of Fame.\\nSaturday from 7 PM at Taichan Bontet.", ["#pedasmampus", "#satetaichan", "#kulinerpalembang"], "Trend: #pedasmampus")
cap2 = CaptionCard("instagram", "Our regulars say the sambal is addictive. We say: prove it. 😏", "Spicy Level Showdown, Saturday 7 PM.\\nWinners eat free and get famous (on our wall).", ["#jajanmalam", "#kulinerpalembang"], "Review: 'The sambal is addictive'")
poster = PosterPreview("Spicy Level Showdown", "Beat level 5 in 60 seconds", "Win free taichan", null, "Saturday · 7 PM · Wall of Fame", "Sign up on WhatsApp", "pop", "Sat only")
wa = WhatsAppPreview("Taichan Bontet", "🌶️ *SPICY LEVEL SHOWDOWN* 🌶️\\n\\nSaturday, 7 PM. Level 5 sambal, 10 skewers, 60 seconds.\\nWinners eat *free* and go on our Wall of Fame 😎\\n\\nReply *JOIN* to get a spot.", ["JOIN", "I'll just watch", "Directions"])
budget = BudgetPlan("Rp 200.000", [b1, b2, b3])
b1 = BudgetItem("Prizes: free portions for winners", "Rp 90.000", "About 4 winners at one portion each", 45)
b2 = BudgetItem("TikTok promote for the teaser reel", "Rp 70.000", "Push the teaser to people within 5 km", 35)
b3 = BudgetItem("Wall of Fame board and printing", "Rp 40.000", "Cork board, photo prints, markers", 20)
refine = RefineBar("Try another version", [r1, r2, r3])
r1 = RefineChip("Calmer tone", @ToAssistant("Make a calmer version for families"))
r2 = RefineChip("In Indonesian", @ToAssistant("Rewrite all promo content in Bahasa Indonesia"))
r3 = RefineChip("No budget", @ToAssistant("Make a version that costs nothing"))`;

/** Pick a canned answer for a demo turn. */
export function pickDemoProgram(opts: { language: string; turn: number; instruction?: string }): string {
  const ask = (opts.instruction ?? "").toLowerCase();
  if (ask.includes("indonesia")) return DEMO_PROGRAM_ID;
  if (ask.includes("english")) return DEMO_PROGRAM_EN;
  if (opts.turn > 0 && !ask.includes("calmer") && !ask.includes("famil")) return DEMO_PROGRAM_PLAYFUL;
  return opts.language === "id" ? DEMO_PROGRAM_ID : DEMO_PROGRAM_EN;
}
