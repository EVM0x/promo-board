# Burn The Chat submission kit

Everything here is a draft. Swap "PromoPilot" for the final name before submitting.

## Entry form

**Name:** PromoPilot

**One-liner:** Type what you want to promote, get a ready-to-post campaign screen grounded in your real Google Maps reviews, not a wall of text.

**Track:** Application. Also opt in to Best Use of Monid and the Hottest Build leaderboard.

**Repo:** https://github.com/EVM0x/promo-board (make it public before submitting)

**Live demo:** <Vercel link, once deployed>

**Video:** <YouTube or Loom link, about 1 minute>

**Description:**

Small local businesses ask chatbots for promo ideas and get 900 words they still have to turn into posts.
PromoPilot answers with a working screen instead.

The owner types one line, like "weekend promo for our sate stall, budget Rp 200.000".
A research agent uses Monid to pull the business's Google Maps reviews, nearby competitors and trending hashtags,
paying per call with a hard cap and showing the cost in the trace.
Then OpenUI streams a full campaign board built from that data: what customers already love (real quotes, initials only),
a competitor table, a 7-day content calendar, copy-ready captions that each say which review they came from,
a styled price poster, a WhatsApp broadcast ready to send, and a budget that adds up.

Tap "More playful" or "In Indonesian" and the whole screen is rebuilt as v2, so owners can compare versions side by side.
It runs in demo mode with no keys, and switches to live OpenUI and Monid when keys are set.

**Built with:** OpenUI Lang (custom 16-component library, streaming Renderer, ToAssistant actions), OpenUI Gateway, Monid (discover, inspect, run), Next.js.

## Demo video script (about 60 seconds)

| Time | On screen | Voice-over or caption |
| --- | --- | --- |
| 0 to 5s | Split: a chatbot's long text answer vs. PromoPilot's board | "Ask a chatbot for a promo plan and you get this. Small businesses need this." |
| 5 to 15s | Type "Taichan Bontet, Palembang" and the weekend promo line, press Build | "One line about what you want to promote." |
| 15 to 25s | Research trace runs: Monid discover, run, cost; research cards appear | "It reads real Google Maps reviews, nearby competitors and what's trending, through Monid." |
| 25 to 40s | Board streams in: calendar, captions with "Based on review" labels, poster style switch | "Then OpenUI builds a campaign you can use today. Every caption says where it came from." |
| 40 to 50s | Tap "In Indonesian" or "More playful", v2 tab appears; copy the WhatsApp message | "Want it different? One tap rebuilds the whole screen." |
| 50 to 60s | Name, one-liner, repo link | "PromoPilot. A ready-to-post campaign, not a wall of text." |

Tips: record in live mode with both keys so the "Live: OpenUI + Monid" badge shows. Keep the browser at 1280 wide.
If live research for the demo business comes back thin, record with another business that has more reviews.

## Post for X or LinkedIn

Small businesses don't need another wall of AI text. They need something they can post today.

I built PromoPilot for the @openuidev Burn The Chat buildathon: type one line about your promo, and it pulls your real Google Maps reviews, nearby competitors and trends through Monid, then streams a full campaign screen with OpenUI. Calendar, captions, poster, WhatsApp blast, budget.

Repo: <link>
Demo: <video link>

#BurnTheChat #OpenUI #GenerativeUI

## Before you press submit

- [ ] Repo is public and the README shows the screenshots
- [ ] Live site opens and the top badge reads "Live: OpenUI + Monid"
- [ ] Video is about 1 minute, uploaded, and set to public or unlisted
- [ ] Track Application, plus Best Use of Monid and the leaderboard ticked
- [ ] Post on X or LinkedIn is public, tags @openuidev and links the repo and video

## Music in the demo video

The background music is an original track made for this video with `scripts/make-music.py`:
pure Python synthesis (sine pads, plucked strings, synthesized drums), no samples and no third-party recordings.
It is free to use, with no copyright claim from anyone else.
