import { recordRequest, notification } from "./notion-portfolio";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { z } from "zod";
import { absoluteUrl } from "./site";

export const fields = {
  email: z.string().trim().max(254).email().describe("Visitor's reply address"),
  message: z.string().trim().min(5).max(4000).describe("Message for Marek, in plain text"),
};
export const inquiry = z.object({ ...fields, intent: z.enum(["collaboration", "pro-bono", "cv"]) });
type Inquiry = z.infer<typeof inquiry>;

const previewSecret = randomBytes(32);
const intervals = new Map<string, { count: number; until: number }>();

// Local burst protection. Enforce deployment-wide limits at the edge as well.
function allow(key: string, limit: number, duration: number) {
  const now = Date.now();
  const entry = intervals.get(key);
  if (entry && now < entry.until) return ++entry.count <= limit;
  if (intervals.size >= 4096) {
    for (const [id, value] of intervals) if (value.until <= now) intervals.delete(id);
    if (intervals.size >= 4096) return false;
  }
  intervals.set(key, { count: 1, until: now + duration });
  return true;
}

export function guard(request: Request) {
  const origin = request.headers.get("origin");
  const allowed = new Set([new URL(absoluteUrl("/")).origin]);
  if (process.env.VERCEL_URL) allowed.add("https://" + process.env.VERCEL_URL);
  if (process.env.VERCEL_BRANCH_URL) allowed.add("https://" + process.env.VERCEL_BRANCH_URL);
  if (process.env.NODE_ENV !== "production") {
    const host = request.headers.get("host");
    if (host && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) allowed.add("http://" + host);
  }
  if (origin && !allowed.has(origin)) {
    return new Response(null, { status: 403 });
  }
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))
    return new Response(null, { status: 415 });
  if (!allow("api:" + source(request), 90, 60000)) return new Response(null, { status: 429 });
}

function source(request: Request) {
  return request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
}

function canonical(data: Inquiry) {
  return JSON.stringify([data.intent, data.email, data.message]);
}

export function confirmation(data: Inquiry, issued = Date.now()) {
  const key = process.env.CONTACT_RESEND_API_KEY || previewSecret;
  const signature = createHmac("sha256", key).update("draft:" + issued + canonical(data)).digest("hex");
  return issued + "." + signature;
}

export function matchesDraft(data: Inquiry, token: string) {
  const issued = Number(token.split(".")[0]);
  const age = Date.now() - issued;
  return age >= 0 && age < 600000 && confirmation(data, issued) === token;
}

export async function deliver(request: Request, data: Inquiry, sourceName: "Website" | "MCP" = "Website") {
  const hash = createHash("sha256").update(canonical(data)).digest("hex");
  if (!allow("send:" + source(request), 5, 600000) || !allow("all", 60, 86400000))
    return { status: 429, message: "Too many requests. Please try again later." };
  const key = process.env.CONTACT_RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;
  if (process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview")
    return { status: 200, preview: true, message: "Preview only. Your message was checked but no email was sent." };
  const failure = { status: 503, message: "Delivery unavailable. Please try again later." };
  const cv = data.intent === "cv";
  let record: Awaited<ReturnType<typeof recordRequest>> | undefined;
  if (cv) {
    try { record = await recordRequest(hash + "-" + new Date().toISOString().slice(0, 10), data.email, data.message, sourceName); }
    catch { console.warn("CV request could not be saved to Notion. Sending email fallback."); }
  }
  let sent = false;
  if (key && from && to) try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", "Idempotency-Key": "portfolio-" + hash },
      body: JSON.stringify({
        from, to: [to], reply_to: data.email,
        subject: cv ? "CV request · approval required" : data.intent === "pro-bono" ? "Pro bono request" : "Collaboration inquiry",
        text: "Reply to: " + data.email + "\n\n" + data.message +
          (cv ? "\n\nNo CV has been shared. Review this request before replying.\n" + (record?.url || "Notion unavailable. Please record manually.") : ""),
      }),
      signal: AbortSignal.timeout(8000),
    });
    sent = response.ok && Boolean((await response.json()).id);
  } catch { /* Never log contact details or provider credentials. */ }
  if (record) await notification(record.id, sent).catch(() => console.warn("CV notification status update failed"));
  if (cv && (record || sent)) return { status: 200, message: "Your CV request is pending Marek’s approval." };
  return sent ? { status: 200, message: "Thanks! Your message is on its way to Marek." } : failure;
}
