import type { RichTextItemResponse } from "@notionhq/client/build/src/api-endpoints";
import { Client, isFullPage, isFullBlock, collectPaginatedAPI } from "@notionhq/client";

const knowledge = "43774a9b-c4c7-81ec-b180-000bc4b15f30";
const requests = "43774a9b-c4c7-81be-be92-000bb50b79fd";

function connect() {
  if (!process.env.NOTION_API_KEY) throw new Error("Missing Notion connection");
  return new Client({ auth: process.env.NOTION_API_KEY, timeoutMs: 5000, logger: () => {} });
}

export async function searchKnowledge(query = "") {
  const client = connect();
  const pages = await collectPaginatedAPI(client.dataSources.query, {
    data_source_id: knowledge,
    filter: { and: [
      { property: "Visibility", select: { equals: "Public" } },
      { property: "Status", select: { equals: "Published" } },
    ] },
    sorts: [{ timestamp: "last_edited_time", direction: "descending" }],
  });
  const result = [];
  for (const page of pages) {
    if (!isFullPage(page) || page.archived || page.in_trash) continue;
    const { Visibility, Status, Title, Summary, Category } = page.properties;
    if (Visibility?.type !== "select" || Visibility.select?.name !== "Public" ||
        Status?.type !== "select" || Status.select?.name !== "Published" || Title?.type !== "title") continue;
    const title = Title.title.map(t => t.plain_text).join("");
    const summary = Summary?.type === "rich_text" ? Summary.rich_text.map(t => t.plain_text).join("") : "";
    const category = Category?.type === "select" ? Category.select?.name : undefined;
    const blocks = await collectPaginatedAPI(client.blocks.children.list, { block_id: page.id });
    const text = blocks.flatMap(block => {
      if (!isFullBlock(block) || block.archived || block.in_trash) return [];
      switch (block.type) {
        case "paragraph": case "heading_1": case "heading_2": case "heading_3":
        case "bulleted_list_item": case "numbered_list_item": case "quote":
          return [(Reflect.get(block, block.type) as { rich_text: RichTextItemResponse[] }).rich_text.map(t => t.plain_text).join("")];
        default: return [];
      }
    }).join("\n");
    if ([title, summary, category, text].join(" ").toLowerCase().includes(query.toLowerCase()))
      result.push({ title, summary, category, text: text.slice(0, 8000) });
    if (result.length >= 10) break;
  }
  return result;
}

export async function recordRequest(id: string, email: string, reason: string, source: string) {
  const client = connect();
  const existing = await client.dataSources.query({
    data_source_id: requests, filter: { property: "Request ID", rich_text: { equals: id } }, page_size: 1,
  });
  const prior = existing.results[0];
  if (prior && isFullPage(prior)) return { id: prior.id, url: prior.url };
  const page = await client.pages.create({
    parent: { type: "data_source_id", data_source_id: requests },
    properties: {
      Requester: { title: [{ text: { content: email } }] },
      Email: { email },
      Reason: { rich_text: (reason.match(/[\s\S]{1,1000}/gu) ?? []).map(content => ({ text: { content } })) },
      Decision: { select: { name: "Pending" } },
      Notification: { select: { name: "Pending" } },
      Source: { select: { name: source } },
      "Request ID": { rich_text: [{ text: { content: id } }] },
    },
  });
  if (!isFullPage(page)) throw new Error("Incomplete Notion response");
  return { id: page.id, url: page.url };
}

export async function notification(pageId: string, sent: boolean) {
  await connect().pages.update({ page_id: pageId, properties: {
    Notification: { select: { name: sent ? "Sent" : "Failed" } },
  } });
}
