# Yad Atlas

The Yad Atlas website: shop, artisan pages, request form, order tracking, team dashboard and artisan app.
Plain HTML, CSS and JavaScript: no build step. Supabase stores the products, collections, photos, requests and messages, so everyone who visits sees the same shop.

## What is in the folder

| File | What it is |
|---|---|
| `index.html` | The page that loads everything |
| `config.js` | **Your settings**: Supabase address and key, demo content on/off |
| `css/app.css` | All the styles (colours, glass, layout) |
| `js/data.js` | Demo artisans and products, default texts and prices |
| `js/core.js` | Pricing rule, drawings, shared parts |
| `js/supabase.js` | Connection to Supabase |
| `js/public.js` | The public pages |
| `js/admin.js` | The team dashboard |
| `js/artisan.js` | The artisan app (Arabic, French, English) |
| `js/chat.js` | The "Ask us" chatbot |
| `js/main.js` | Page routing and clicks |
| `js/shop.js` | Cart, checkout, orders and the order emails |
| `supabase/functions/order-mail/index.ts` | Server code that sends the order emails |
| `supabase/functions/ask-yad/index.ts` | Server code for the AI chatbot (keeps your API key secret) |
| `supabase/schema.sql` | Creates the tables and security rules in Supabase |

## 1. Run it on your laptop

You need a small local server (the sign-in link does not work if you double-click `index.html`).

Open a terminal in this folder and run **one** of these:

```
npx serve -l 3000
```
or
```
python -m http.server 3000
```

Then open **http://localhost:3000**. Without Supabase settings, the site runs in demo mode: everything works, but it saves only in your browser.

## 2. Connect Supabase

1. Create a free project at **supabase.com**.
2. Open **SQL Editor → New query**, paste everything from `supabase/schema.sql`, change `your.email@example.com` on the last line to your email, and press **Run**.
3. Open **Project Settings → API**. Copy the **Project URL** and the **anon public** key into `config.js`.
4. Open **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:3000` (change it to your real address when you publish)
   - **Redirect URLs**: add `http://localhost:3000/**` (and later `https://your-site.netlify.app/**`)
5. Reload the site, go to **Dashboard** (footer), enter your email and open the link you receive **in the same browser**.

The dashboard status now reads "Saved to Supabase". Add a product, then open the site in another browser: it is there.

To add a team member, run in the SQL Editor:
```sql
insert into public.admins (email) values ('colleague@example.com');
```

## 3. Replace the demo content

The six demo artisans and 18 demo products are in the code, not in Supabase. While `showDemoContent` is `true` they show on the site, and editing or deleting one in the dashboard saves your change to Supabase.

When your real artisans and products are in, set `showDemoContent: false` in `config.js`. The demo items disappear; everything you added stays.

## 4. Put it online so people can see it

Your laptop only serves the site to you. To let buyers visit, upload this folder to a free host:

- **Netlify**: app.netlify.com → *Add new site → Deploy manually* → drag the folder in.
- **Vercel** or **GitHub Pages** work the same way.

Then add the new address to Supabase (step 2.4: Site URL and Redirect URLs).

The `anon` key in `config.js` is meant to be public. Security comes from the rules in `schema.sql`: visitors can read the catalogue and send requests; only emails in the `admins` table can change anything or read orders. Never put the `service_role` key in this folder.

## 5. Turn on the order emails

Orders work without this: they are saved in Supabase and appear in Dashboard → Orders. Until you do this, nobody is emailed, and the site tells the buyer so on the confirmation page instead of pretending an email was sent.

To send the buyer a confirmation and your team a notice, every time someone orders:

1. Make a free account at **resend.com**, add your domain (**Domains → Add**) and follow their DNS steps until it says *Verified*. Then open **API Keys → Create** and copy the key.
   Without a domain of your own you can still test: Resend lets you send from `onboarding@resend.dev` to your own address only.
2. In Supabase open **Edge Functions → Deploy a new function → Via editor**. Name it `order-mail`, paste everything from `supabase/functions/order-mail/index.ts`, and deploy.
3. In that function's settings, turn **off** "Verify JWT" (buyers are not signed in).
4. Open **Edge Functions → Secrets** and add:

   | Secret | What to put |
   |---|---|
   | `RESEND_API_KEY` | the key from step 1 |
   | `MAIL_FROM` | the sender on your verified domain, e.g. `Yad Atlas <orders@yadatlas.com>` |
   | `TEAM_EMAIL` | where your team gets the new-order notice, e.g. `hello@yadatlas.com` |
   | `SITE_URL` | (optional) your website address, e.g. `https://yadatlas.com` |

5. In `config.js` set `orderMail: true`.
6. Place a test order on the site. You should get both emails, and the confirmation page should say the email is on its way. If it does not arrive, open **Edge Functions → order-mail → Logs**.

The website never sends the text of an email: it sends only the order reference and the email address on that order, and the function writes the message from what is in the database. So nobody can use it to send their own mail, and each order is emailed only once.

## 6. Turn on the AI chatbot (optional)

The "Ask us" chat button works straight away with simple answers from your FAQ and products. To let Claude answer in full sentences, in any language, connect it once:

1. Get an API key at **console.anthropic.com** (API keys). It is paid per use; a short chat costs a fraction of a cent with the default model.
2. In Supabase open **Edge Functions → Deploy a new function → Via editor**. Name it `ask-yad`, paste everything from `supabase/functions/ask-yad/index.ts`, and deploy.
3. In that function's settings, turn **off** "Verify JWT" (visitors are not signed in).
4. Open **Edge Functions → Secrets** and add `ANTHROPIC_API_KEY` with your key.
5. In `config.js` set `aiChat: true`.

The key stays in Supabase, never in the website files. The chatbot only knows what the site shows: pieces and prices for the visitor's country, makers, delivery, customs, payment, returns and how to join. It cannot take orders or payments; it sends people to "Request this piece" or WhatsApp. If the function fails, the chat falls back to the simple answers.

To limit cost, set a monthly spending limit in the Anthropic console.

## What is not connected yet

- **Payment**: nobody pays on the website. The buyer orders, you contact them, and you paste a card or PayPal payment link into the order in the dashboard; the buyer then sees a *Pay now* button on *Track my order*.
- **Emails**: the two order emails are sent once you finish step 5. The later status emails (contacted, paid, shipped) are not sent automatically: each order page shows the text with an *Open in email* button.
- **Orders page password**: set one in Dashboard → Content. It keeps the page shut on a shared screen. What really protects buyers' addresses is the `admins` table in Supabase: only those emails can read orders at all.
- **Artisan app sign-in**: the code is shown on screen (demo). A real version needs an SMS or WhatsApp provider.
- **Analytics** count only the browser they happen in.
- **Prices**: shipping rates, exchange rates and margin are examples. Change them in Dashboard → Pricing.
