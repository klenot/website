import { afterEach, expect, it, vi } from "vitest";
import { getBlogPostBySlug, getBlogPostMetaBySlug, getPostsFromNotion } from "./notion";

const { query, blocks } = vi.hoisted(() => ({ query: vi.fn(), blocks: vi.fn() }));

vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));
vi.mock("@notionhq/client", async importOriginal => ({
  ...await importOriginal<typeof import("@notionhq/client")>(),
  Client: class {
    dataSources = { query };
    blocks = { children: { list: blocks } };
  },
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

function page(title: string, placement: string) {
  return {
    object: "page", id: title, url: "https://example.org/page", created_time: "2026-12-21T12:00:00Z",
    properties: {
      title: { type: "title", title: [{ plain_text: title }] },
      published: { type: "select", select: { name: "Published" } },
      placement: { type: "select", select: { name: placement } },
    },
  };
}

it("lists published projects across pages and resolves the new card's slug and metadata", async () => {
  vi.stubEnv("NOTION_API_KEY", "mock");
  vi.stubEnv("NOTION_DATABASE_ID", "portfolio");
  query.mockImplementation(({ start_cursor }) => start_cursor
    ? { results: [page("Ping · Live Activities", "Projects")], has_more: false, next_cursor: null }
    : { results: [page("Dattoo", "Projects"), page("News", "Blog")], has_more: true, next_cursor: "more" });
  blocks.mockResolvedValue({ results: [], has_more: false });

  const projects = await getPostsFromNotion("project");
  expect(query).toHaveBeenCalledWith(expect.objectContaining({
    filter: { property: "published", select: { equals: "Published" } },
  }));
  expect(projects.map(p => p.slug)).toEqual(["dattoo", "ping-live-activities"]);
  expect((await getPostsFromNotion("blog")).map(p => p.slug)).toEqual(["news"]);
  const { slug, title } = projects[1];
  expect(await getBlogPostMetaBySlug(slug)).toMatchObject({ slug, title });
  expect(await getBlogPostBySlug(slug)).toMatchObject({ slug, title, tag: "project" });
  expect(await getBlogPostBySlug("news")).toMatchObject({ tag: "blog" });
  expect(await getBlogPostBySlug("missing")).toBeNull();
  expect(blocks).toHaveBeenCalledTimes(2);
});
