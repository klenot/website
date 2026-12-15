import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const origin = "http://127.0.0.1:3002";
const client = new Client({ name: "local-check", version: "1" });
const draft = { email: "test@example.com", message: "Local preview check" };
const call = (name, args = {}) => client.callTool({ name, arguments: args });
try {
  await client.connect(new StreamableHTTPClientTransport(new URL("/mcp", origin)));
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(t => t.name).sort(), ["explore_projects", "get_profile", "propose_collaboration", "request_cv", "request_pro_bono", "search_knowledge"]);
  assert.match((await call("get_profile")).content[0].text, /Marek Klenotič/);
  assert.ok(Array.isArray(JSON.parse((await call("explore_projects")).content[0].text)));
  for (const name of ["propose_collaboration", "request_pro_bono", "request_cv"]) {
    const result = await call(name, draft);
    const { confirmation, status } = JSON.parse(result.content[0].text);
    assert.equal(status, "draft");
    const approved = { ...draft, confirmed: true, confirmation };
    assert.ok((await call(name, { ...approved, message: "Changed after approval" })).isError);
    assert.match((await call(name, approved)).content[0].text, /Preview only/);
  }
  const response = await fetch(origin + "/api/contact", {
    method: "POST", headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify({ ...draft, intent: "pro-bono", confirmed: true }),
  });
  assert.equal((await response.json()).preview, true);
  console.log("MCP and composer preview checks passed");
} finally { await client.close(); }
