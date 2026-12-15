import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { forMachinesMd } from "@/data/for-machines-content";
import { confirmation, deliver, fields, guard, matchesDraft } from "@/lib/contact";
import { getPostsFromNotion } from "@/lib/notion";
import { searchKnowledge } from "@/lib/notion-portfolio";
import { absoluteUrl } from "@/lib/site";

function reply(text: string, isError = false) {
  return { content: [{ type: "text" as const, text }], isError };
}

export async function POST(request: Request) {
  const rejected = guard(request);
  if (rejected) return rejected;
  const server = new McpServer({ name: "marek-klenotic", version: "1.0.0" });
  server.registerTool("get_profile", {
    description: "Read Marek Klenotič’s public profile, experience, contact details and recommendations.",
    annotations: { readOnlyHint: true },
  }, async () => reply(forMachinesMd));
  server.registerTool("explore_projects", {
    description: "List Marek’s published projects with summaries and links. Optionally filter by keyword.",
    inputSchema: { query: z.string().trim().max(120).optional() },
    annotations: { readOnlyHint: true },
  }, async ({ query }) => {
    const projects = await getPostsFromNotion("project");
    const results = projects.filter(p => !query || (p.title + " " + p.description).toLowerCase().includes(query.toLowerCase()))
      .map(p => ({ title: p.title, description: p.description, url: absoluteUrl("/blog/" + p.slug) }));
    return reply(JSON.stringify(results));
  });

  server.registerTool("search_knowledge", {
    description: "Search Marek’s published public Notion notes by keyword. Returns up to ten matches.",
    inputSchema: { query: z.string().trim().max(120).optional() },
    annotations: { readOnlyHint: true },
  }, async ({ query }) => {
    try { return reply(JSON.stringify(await searchKnowledge(query))); }
    catch { return reply("Knowledge base unavailable. Use get_profile for the public profile.", true); }
  });

  for (const [name, intent] of [["propose_collaboration", "collaboration"], ["request_pro_bono", "pro-bono"], ["request_cv", "cv"]] as const) {
    server.registerTool(name, {
      description: (intent === "cv" ? "Request Marek’s CV for his personal review. No access is granted automatically." : "Draft a " + intent + " email to Marek.") + " First omit confirmation. Show the exact draft to the visitor, then only after explicit approval repeat with confirmed=true and the returned confirmation token.",
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
      inputSchema: { ...fields, confirmed: z.boolean().optional(), confirmation: z.string().max(100).optional() },
    }, async ({ email, message, confirmed, confirmation: token }) => {
      const data = { email, message, intent };
      if (!confirmed) return reply(JSON.stringify({
        status: "draft", ...data, confirmation: confirmation(data),
        instruction: "No email sent. Show this draft and request approval before sending. Token expires in 10 minutes.",
      }));
      if (!token || !matchesDraft(data, token)) return reply("Draft changed or expired. Prepare a new draft and ask again.", true);
      const result = await deliver(request, data, "MCP");
      return reply(result.message, result.status !== 200);
    });
  }

  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined, enableJsonResponse: true, maxRequestBodySize: 32768,
  });
  await server.connect(transport);
  try {
    const response = await transport.handleRequest(request);
    response.headers.set("Cache-Control", "no-store");
    return response;
  } finally { await server.close(); }
}

export function GET() {
  return new Response("Connect with an MCP client using Streamable HTTP. See /agents.md", {
    status: 405, headers: { Allow: "POST" },
  });
}
