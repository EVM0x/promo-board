# Deploy on Vercel (works from a phone)

1. Open vercel.com and sign in with GitHub (account EVM0x).
2. Tap **Add New… → Project**, find **promo-board** in the list and tap **Import**.
   If it is not listed, tap the link to adjust GitHub app permissions and allow the repo.
3. Leave Framework as **Next.js** and the build settings as they are.
4. Open **Environment Variables** and add two rows:
   - `THESYS_API_KEY` = your OpenUI secret key (starts with `sk-th-`, from console.thesys.dev/keys)
   - `MONID_API_KEY` = your Monid key (from app.monid.ai/access/api-keys)
5. Tap **Deploy** and wait for the green "Ready".
6. Open the site. The badge in the top bar should read **Live: OpenUI + Monid**.
   With no keys it still works and reads **Demo mode**.

Changed a key later? Settings → Environment Variables, edit, then Deployments → latest → Redeploy.

Note: the site link is public, so anyone who opens it can trigger paid Monid calls.
Each research is capped at `MONID_MAX_RUNS` (default 6) calls, and you can set `DEMO_MODE=1` to switch live calls off.
