import { deliver, guard, inquiry } from "@/lib/contact";
import { z } from "zod";

const submission = inquiry.extend({ confirmed: z.literal(true), website: z.literal("").optional() });

export async function POST(request: Request) {
  const rejected = guard(request);
  if (rejected) return rejected;
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 32768) {
      await reader.cancel();
      return new Response(null, { status: 413 });
    }
    chunks.push(value);
  }
  let body: unknown;
  try { body = JSON.parse(Buffer.concat(chunks).toString()); }
  catch { return new Response(null, { status: 400 }); }
  const input = submission.safeParse(body);
  if (!input.success) return Response.json({ message: "Check your email and enter a message of 5–4,000 characters." }, { status: 400 });
  const result = await deliver(request, input.data);
  return Response.json(result, { status: result.status });
}
