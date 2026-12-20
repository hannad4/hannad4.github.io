# Contact form relay (Cloudflare Worker + EmailJS private key + Turnstile)

This Worker sits between the portfolio's contact form and EmailJS:

```
Browser form ──POST JSON──> Cloudflare Worker ──siteverify──> Turnstile
                                   │
                                   └──POST (private key)──> EmailJS ──> your inbox
```

- The browser only knows the Worker URL and the Turnstile **site key** (both public by design).
- The EmailJS **private key** and Turnstile **secret key** live in Worker secrets and never reach the site bundle.
- Every submission must pass a server-side Turnstile check, plus validation, a honeypot check, and length limits. EmailJS strict mode rejects any request that lacks the private key, so the old public key in git history can no longer send mail by itself.
- Cost: $0. Cloudflare Workers free tier allows 100,000 requests/day; Turnstile is free. EmailJS free tier allows 200 emails/month.

## One-time setup

### 1. Prepare and harden the EmailJS account

In the [EmailJS dashboard](https://dashboard.emailjs.com/):

1. **Account → API Keys** (older UI: Account → General → API Keys): copy the **Private Key**. This goes only into the Cloudflare Worker secret `EMAILJS_PRIVATE_KEY` — never into a site file or git. (Optional: regenerate the Public Key too; then set the new value as the `EMAILJS_PUBLIC_KEY` Worker variable, because the defaults in `worker.js` contain the old public key.)
2. **Account → Security → API Settings**:
   - Set API access to **Server-side** (or **Hybrid**). In the older UI, tick **Allow EmailJS API for non-browser applications**. The default Client-side setting rejects the Worker's server-side requests with a 403.
   - Enable **Use Private Key (recommended)**. With this on, a request carrying only the exposed public key (like the old browser bundle's call) is rejected. Note that this switch immediately stops the old live form from sending, so finish steps 2–4 and deploy the updated site right away.
3. **Email Templates → `template_75gr00i`**
   - Open the template's **Settings** tab and make sure **Enable reCAPTCHA V2 verification** is **unchecked** (Turnstile replaces it in the Worker).
   - Make sure the **To Email** is your fixed inbox address (never a `{{variable}}`) and the **Reply To** is `{{contacter_email}}` so replies go to the visitor.
   - Confirm the template body uses `{{contacter_name}}`, `{{contacter_email}}`, `{{contacter_subject}}`, `{{contacter_message}}` — these are the exact field names the old form sent via `sendForm`. If your template uses other variable names, edit `template_params` in `worker.js` to match.

### 2. Create a Turnstile widget (free)

In the Cloudflare dashboard → **Turnstile** → **Add widget**:

- Hostnames: `hannad4.github.io`, `localhost` (add `127.0.0.1` too if you want local testing on that host)
- Widget mode: **Managed**
- Copy the **Site Key** (public, goes in the site env) and **Secret Key** (Worker secret).

### 3. Deploy the Worker (free)

**Option A — Cloudflare dashboard (no tools needed):**

1. Cloudflare dashboard → **Workers & Pages** → **Create application** → **Start with Hello World!** → **Get started**. (The dashboard no longer shows a separate “Create Worker” button.)
2. Name it `contact-relay` (or anything you like) and deploy the starter.
3. Open the Worker → **Edit code**, replace everything with the contents of `worker.js`, and deploy.
4. Worker → **Settings → Variables and Secrets**:
   - Secret `EMAILJS_PRIVATE_KEY` = private key from step 1
   - Secret `TURNSTILE_SECRET_KEY` = Turnstile secret key from step 2
   - Optional plain variables (defaults are in `worker.js`): `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `ALLOWED_ORIGINS`
   - Save and deploy.
5. Copy the Worker URL, e.g. `https://contact-relay.<your-subdomain>.workers.dev`.

**Option B — Wrangler CLI:**

```bash
cd contact-worker
npx wrangler login
npx wrangler deploy
npx wrangler secret put EMAILJS_PRIVATE_KEY
npx wrangler secret put TURNSTILE_SECRET_KEY
```

(`wrangler.toml` holds the non-secret defaults. Re-run `npx wrangler deploy` after editing `worker.js` or `wrangler.toml`.)

### 4. Point the site at the Worker

In `new-website/`, copy `.env.example` to `.env.production.local` (gitignored) with:

```bash
REACT_APP_CONTACT_ENDPOINT=https://contact-relay.<your-subdomain>.workers.dev
REACT_APP_TURNSTILE_SITE_KEY=<your Turnstile Site Key>
```

Both values are public. Never put `EMAILJS_PRIVATE_KEY` or `TURNSTILE_SECRET_KEY` in the frontend env. Rebuild / redeploy the site (`npm run deploy`). If both values are missing when the site builds, the contact section shows a "Contact form is being reconfigured" card with the direct email link instead of the form.

For local testing, put the same two lines in `.env.local` (also gitignored). `ALLOWED_ORIGINS` on the Worker already allows `http://localhost:3000` and `http://127.0.0.1:3000`, and the Turnstile widget should include `localhost` as a hostname.

## Verification

Quick check that the Worker is alive and rejects missing Turnstile tokens:

```bash
curl -i -X POST "https://contact-relay.<your-subdomain>.workers.dev" \
  -H "Origin: https://hannad4.github.io" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","subject":"Test","message":"Hello"}'
```

Expected: `HTTP/2 400` with `{"ok":false,"error":"verification_required"}`. A request without the allowed `Origin` should return `403 forbidden`.

Then send a real message through the live form and confirm it arrives in your inbox. In EmailJS strict mode, a direct browser call using only the old public key (service ID + template ID + public key) now returns a 403 error.

## Troubleshooting

| Symptom (browser console/network) | Cause / fix |
| --- | --- |
| CORS error on the request | `ALLOWED_ORIGINS` on the Worker must exactly match the page origin (scheme + host + port), e.g. `https://hannad4.github.io` or `http://localhost:3000`. |
| `403 forbidden` | Request `Origin` not in `ALLOWED_ORIGINS`. |
| `403 verification_failed` | Turnstile site key/secret mismatch, widget hostname missing, or a reused/expired token (the form resets the widget after every attempt). |
| `400 verification_required` | Frontend did not send a Turnstile token; wait for the widget to finish or check for script blockers. |
| `500 server_not_configured` | One or both Worker secrets are missing. Add them in Settings → Variables and Secrets and redeploy. |
| `502 send_failed` | Check EmailJS: private key value, "Allow EmailJS API for non-browser applications" enabled, service/template IDs, template recipient fixed, and the 200/month free quota. Check Worker logs for the EmailJS status. |
| Turnstile widget does not appear | Script blocked by an extension, or `hannad4.github.io`/`localhost` missing from the Turnstile widget hostnames. |

## Rotating credentials

- **EmailJS private key**: regenerate it in EmailJS → Account → API Keys, update the `EMAILJS_PRIVATE_KEY` Worker secret, and redeploy the Worker.
- **Turnstile keys**: rotate in the Turnstile dashboard, update `TURNSTILE_SECRET_KEY` on the Worker and `REACT_APP_TURNSTILE_SITE_KEY` on the site.
- **EmailJS public key (optional)**: regenerate it, then set `EMAILJS_PUBLIC_KEY` as a Worker variable. This is defense-in-depth once strict mode is on.
