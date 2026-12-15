import { afterEach, expect, it, vi } from "vitest";
import { confirmation, deliver, guard, matchesDraft, inquiry } from "./contact";

const request = new Request("https://www.mklenotic.com/api/contact", { method: "POST" });
const draft = { intent: "pro-bono" as const, email: "hello@example.org", message: "Help with a project" };

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("ties approval to the address, intent, message and ten minute window", () => {
  const token = confirmation(draft);
  expect(matchesDraft(draft, token)).toBe(true);
  expect(matchesDraft({ ...draft, email: "other@example.org" }, token)).toBe(false);
  expect(matchesDraft({ ...draft, intent: "collaboration" }, token)).toBe(false);
  expect(matchesDraft(draft, confirmation(draft, Date.now() - 600001))).toBe(false);
});

it("rejects foreign browser origins, invalid addresses and blank messages", () => {
  expect(guard(new Request(request, { headers: { origin: "https://example.org" } }))?.status).toBe(403);
  expect(inquiry.safeParse({ ...draft, email: "invalid" }).success).toBe(false);
  expect(inquiry.safeParse({ ...draft, message: "      " }).success).toBe(false);
});

it("never delivers previews, fails closed without credentials and uses a fixed recipient for live mail", async () => {
  const send = vi.fn<(url: string, init: RequestInit) => Promise<Response>>().mockResolvedValue(Response.json({ id: "mock" }));
  vi.stubGlobal("fetch", send);
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("CONTACT_RESEND_API_KEY", "mock");
  vi.stubEnv("CONTACT_FROM_EMAIL", "from@example.org");
  vi.stubEnv("CONTACT_TO_EMAIL", "to@example.org");
  expect(await deliver(request, draft)).toMatchObject({ preview: true });
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("CONTACT_RESEND_API_KEY", "");
  expect(await deliver(request, draft)).toMatchObject({ status: 503 });
  expect(send).not.toHaveBeenCalled();
  vi.stubEnv("CONTACT_RESEND_API_KEY", "mock");
  expect(await deliver(request, draft)).toMatchObject({ status: 200 });
  expect(JSON.parse(String(send.mock.calls[0][1].body))).toMatchObject({
    to: ["to@example.org"], reply_to: draft.email, subject: "Pro bono request",
  });
  send.mockResolvedValueOnce(new Response(null, { status: 429 }));
  expect(await deliver(request, draft)).toMatchObject({ status: 503 });
});
