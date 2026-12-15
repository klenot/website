# Portfolio contact and MCP

Use the homepage composer or connect an MCP client to the same origin at `/mcp` with Streamable HTTP and no authentication. The server is stateless and supports POST with JSON responses. GET returns 405. The public guide lives at `/agents.md`.

Run the development server on 127.0.0.1 port 3002 and run `node scripts/check-mcp.mjs` against that development server only. It submits synthetic test drafts. Local development and Vercel Preview deployments never call Resend. They return an explicit preview result.

## Enable delivery

Verify the sending domain in the new Resend account. Create a sending-only key scoped to that domain. Set the following server-side environment variables in the production hosting environment and redeploy.

- `CONTACT_RESEND_API_KEY` — dedicated Resend key
- `CONTACT_FROM_EMAIL` — sender on the verified domain
- `CONTACT_TO_EMAIL` — the inbox that receives both types of inquiry

Set `NEXT_PUBLIC_SITE_URL` to the canonical origin without a trailing slash if different from https://www.mklenotic.com. Use that canonical host for MCP clients to avoid POST redirects.

The visitor's email is the reply-to address. The recipient is fixed by server configuration. Missing credentials fail closed. Provider acceptance does not guarantee inbox delivery. Check the first live message and reply address in Resend.

## Abuse controls

Both paths check content type, request size, browser origin, message and address. The composer has a honeypot. MCP drafts return a ten-minute signature bound to the exact message, email and intent. The client must obtain the visitor’s approval before repeating the call with the token and confirmed=true. This checks draft integrity, not the visitor's identity or proof of a human click.

The process-local limits are 90 requests per minute per source, five send attempts per ten minutes per source and 60 sends per rolling day per instance. They reset on restart and do not coordinate across instances. Configure deployment-wide rate limits for POST /api/contact and POST /mcp at the hosting edge before public rollout. Identical submissions use the same Resend idempotency key. No message bodies are logged by the application.
