import { afterEach, expect, it, vi } from "vitest";
import { searchKnowledge } from "./notion-portfolio";
import { deliver } from "./contact";

const mocks = vi.hoisted(() => ({ query: vi.fn(), blocks: vi.fn(), create: vi.fn(), update: vi.fn() }));
vi.mock("@notionhq/client", () => ({
  Client: class {
    dataSources = { query: mocks.query };
    blocks = { children: { list: mocks.blocks } };
    pages = { create: mocks.create, update: mocks.update };
  },
  collectPaginatedAPI: (fn: (input: unknown) => unknown, input: unknown) => fn(input),
  isFullPage: () => true, isFullBlock: () => true,
}));
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

it("only reads the content of explicitly public, published pages", async () => {
  vi.stubEnv("NOTION_API_KEY", "mock");
  const page = (status: string, visibility: string) => ({
    id: status + visibility, properties: {
      Title: { type: "title", title: [{ plain_text: "Example" }] },
      Visibility: { type: "select", select: { name: visibility } },
      Status: { type: "select", select: { name: status } },
    },
  });
  mocks.query.mockResolvedValueOnce([page("Draft", "Public"), page("Published", "Private"), page("Published", "Public")]);
  mocks.blocks.mockResolvedValueOnce([{ type: "paragraph", paragraph: { rich_text: [{ plain_text: "Workflow" }] } }]);
  expect(await searchKnowledge("workflow")).toMatchObject([{ title: "Example", text: "Workflow" }]);
  expect(mocks.blocks).toHaveBeenCalledExactlyOnceWith({ block_id: "PublishedPublic" });
});

it("records a pending CV request and notifies only the owner", async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("NOTION_API_KEY", "mock");
  vi.stubEnv("CONTACT_RESEND_API_KEY", "mock");
  vi.stubEnv("CONTACT_FROM_EMAIL", "sender@example.org");
  vi.stubEnv("CONTACT_TO_EMAIL", "owner@example.org");
  mocks.query.mockResolvedValueOnce({ results: [] });
  mocks.create.mockResolvedValueOnce({ id: "row", url: "https://notion.so/row" });
  const send = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ id: "mock" }));
  vi.stubGlobal("fetch", send);
  const result = await deliver(new Request("https://example.org"), { intent: "cv", email: "visitor@example.org", message: "Hiring for operations" }, "MCP");
  expect(result.message).toMatch(/pending/);
  expect(mocks.create.mock.calls[0][0].properties.Decision.select.name).toBe("Pending");
  const mail = JSON.parse(String(send.mock.calls[0][1]?.body));
  expect(mail.to).toEqual(["owner@example.org"]);
  expect(mail.text).toContain("https://notion.so/row");
  expect(mocks.update.mock.calls[0][0].properties.Notification.select.name).toBe("Sent");
});
