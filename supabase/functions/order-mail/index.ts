// Yad Atlas order emails: Supabase Edge Function "order-mail".
// The website sends only an order reference and the email on that order. This function reads the
// order from the database and writes the emails itself, so nobody can use it to send their own text.
// It sends two: the confirmation to the buyer, and the new-order notice to your team.
// It sends them once per order; calling it again does nothing.
//
// Secrets to set in Supabase (Edge Functions > Secrets):
//   RESEND_API_KEY  the key from resend.com
//   MAIL_FROM       the sender, on a domain you verified at Resend, e.g. Yad Atlas <orders@yadatlas.com>
//   TEAM_EMAIL      where your team gets the new-order notice, e.g. hello@yadatlas.com
//   SITE_URL        (optional) your website address, used in the "follow your order" line
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are already there.

const RESEND = Deno.env.get("RESEND_API_KEY");
const FROM = Deno.env.get("MAIL_FROM");
const TEAM = Deno.env.get("TEAM_EMAIL");
const SITE = Deno.env.get("SITE_URL") ?? "";
const URL = Deno.env.get("SUPABASE_URL");
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const money = (n: number, cur: string) => {
  try { return new Intl.NumberFormat("en-GB", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(n); }
  catch { return `${cur} ${Math.round(n)}`; }
};
const mad = (n: number) => "MAD " + Math.round(Number(n) || 0).toLocaleString("en-US");

function page(title: string, intro: string, rows: string, foot: string) {
  return `<!doctype html><html><body style="margin:0;background:#F4F7FA;font:16px/1.5 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#4B5361">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:24px;padding:28px" cellpadding="0" cellspacing="0"><tr><td>
<p style="margin:0 0 18px;font:300 22px Georgia,serif;color:#000">Yad&nbsp;Atlas</p>
<h1 style="margin:0 0 14px;font-size:24px;line-height:1.2;color:#2E323A">${title}</h1>
${intro}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;border-top:1px solid #D5DCE3">${rows}</table>
${foot}
<p style="margin:22px 0 0;font-size:13px;color:#6B7280">Yad Atlas, Marrakech</p>
</td></tr></table></td></tr></table></body></html>`;
}
const row = (left: string, right: string, strong = false) =>
  `<tr><td style="padding:9px 0;border-bottom:1px solid #EDF1F5${strong ? ";font-weight:700;color:#2E323A;font-size:18px" : ""}">${left}</td>
   <td align="right" style="padding:9px 0;border-bottom:1px solid #EDF1F5;white-space:nowrap${strong ? ";font-weight:700;color:#2E323A;font-size:18px" : ""}">${right}</td></tr>`;

async function send(to: string, subject: string, html: string, text: string, replyTo?: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject, html, text, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  if (!r.ok) throw new Error("resend " + r.status + " " + (await r.text()).slice(0, 300));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply({ sent: false, error: "Use POST" }, 405);
  if (!RESEND || !FROM || !TEAM) return reply({ sent: false, error: "RESEND_API_KEY, MAIL_FROM or TEAM_EMAIL is not set" }, 500);

  let ref = "", email = "";
  try { const b = await req.json(); ref = String(b.ref || "").trim().toUpperCase(); email = String(b.email || "").trim().toLowerCase(); }
  catch { return reply({ sent: false, error: "Send JSON" }, 400); }
  if (!/^YA-[A-Z0-9]{6}$/.test(ref)) return reply({ sent: false, error: "Bad reference" }, 400);

  const head = { apikey: SERVICE!, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" };
  const res = await fetch(`${URL}/rest/v1/orders?ref=eq.${ref}&select=ref,data`, { headers: head });
  if (!res.ok) return reply({ sent: false, error: "Could not read the order" }, 500);
  const rows = await res.json();
  const o = rows[0]?.data;
  if (!o) return reply({ sent: false, error: "No such order" }, 404);
  // The caller must already know the buyer's email: this is not an open way to send mail.
  if (String(o.buyer?.email || "").toLowerCase() !== email) return reply({ sent: false, error: "Reference and email do not match" }, 403);
  if (o.mailedAt) return reply({ sent: true, already: true });

  const b = o.buyer, items = o.items || [], q = o.quote || {};
  const how = { phone: "a phone call", whatsapp: "WhatsApp", email: "email" }[b.contact as string] || "WhatsApp";
  const addr = [b.address, [b.city, b.postcode].filter(Boolean).join(" "), b.countryName || b.country].filter(Boolean);
  const lines = items.map((i: any) =>
    row(`${esc(i.title)}${i.qty > 1 ? ` &times; ${i.qty}` : ""}<br><span style="font-size:12px;color:#6B7280">${esc(i.ref)}</span>`, money(i.line, i.cur)));
  const totals = [
    row("Delivery", money(q.shipping || 0, q.cur)),
    row("Total", money(q.total || 0, q.cur), true),
  ];
  const textItems = items.map((i: any) => `- ${i.title}${i.qty > 1 ? ` x ${i.qty}` : ""} (${i.ref}): ${money(i.line, i.cur)}`).join("\n");
  const track = SITE ? `${SITE.replace(/\/$/, "")}/#/track` : "the Track my order page on our website";

  const buyerHtml = page(
    `Thank you, ${esc(String(b.name).split(" ")[0])}.`,
    `<p style="margin:0 0 6px">We have your order <b style="color:#2E323A">${esc(o.ref)}</b>. <b>No payment has been taken.</b></p>
     <p style="margin:0">A person from Yad Atlas will contact you by ${how} within 24 hours to agree how you pay and to confirm delivery.</p>`,
    [...lines, ...totals].join(""),
    `<p style="margin:0 0 6px;font-weight:600;color:#2E323A">Delivery address</p>
     <p style="margin:0 0 18px">${addr.map(esc).join("<br>")}</p>
     <p style="margin:0">Follow your order at ${esc(track)} with this reference and your email address.</p>`,
  );
  const buyerText = `Thank you, ${b.name}.\n\nWe have your order ${o.ref}. No payment has been taken.\n\n${textItems}\n\nTotal: ${money(q.total || 0, q.cur)}\n\nA person from Yad Atlas will contact you by ${how} within 24 hours to agree how you pay and to confirm delivery.\n\nDelivery address\n${addr.join("\n")}\n\nFollow your order at ${track} with this reference and your email address.\n\nYad Atlas, Marrakech`;

  const teamHtml = page(
    `New order ${esc(o.ref)}`,
    `<p style="margin:0">${esc(b.name)} &middot; ${esc(b.email)} &middot; ${esc(b.phone || "")}<br>Prefers ${how}.</p>`,
    [...lines, ...totals, row("To the makers", mad(q.mad?.artisan || 0)), row("Margin", mad(q.mad?.margin || 0))].join(""),
    `<p style="margin:0 0 6px;font-weight:600;color:#2E323A">Deliver to</p><p style="margin:0 0 14px">${addr.map(esc).join("<br>")}</p>
     ${b.notes ? `<p style="margin:0 0 14px"><b>Note from the buyer:</b> ${esc(b.notes)}</p>` : ""}
     <p style="margin:0">Open it in the dashboard under Orders &rarr; ${esc(o.ref)}.</p>`,
  );
  const teamText = `New order ${o.ref}\n\n${textItems}\n\nTotal: ${money(q.total || 0, q.cur)} (${mad(q.mad?.total || 0)})\nTo the makers: ${mad(q.mad?.artisan || 0)}\n\n${b.name}\n${b.email}\n${b.phone || ""}\nPrefers ${how}\n\nDeliver to\n${addr.join("\n")}\n${b.notes ? `\nNote from the buyer: ${b.notes}\n` : ""}`;

  try {
    await send(b.email, `Your Yad Atlas order ${o.ref}`, buyerHtml, buyerText, TEAM);
    await send(TEAM, `New order ${o.ref} — ${b.name}`, teamHtml, teamText, b.email);
  } catch (e) {
    console.error(e);
    return reply({ sent: false, error: String(e).slice(0, 200) }, 502);
  }
  // Mark it, so a second call cannot send the buyer the same email again.
  await fetch(`${URL}/rest/v1/orders?ref=eq.${ref}`, {
    method: "PATCH", headers: { ...head, Prefer: "return=minimal" },
    body: JSON.stringify({ data: { ...o, mailedAt: new Date().toISOString() } }),
  });
  return reply({ sent: true });
});
