import { NextResponse } from "next/server";
import { badRequest, parseBody, requireSession } from "@/lib/server/api";
import { getStartupById } from "@/lib/server/db";
import { analyze, answerWithRag } from "@/lib/server/ai";
import { z } from "zod";
import { hitRateLimit } from "@/lib/server/rateLimit";

const aiAskSchema = z.object({
  startupId: z.string().min(1),
  question: z.string().min(2),
});

export async function POST(req: Request) {
  const auth = await requireSession();
  if (!auth.ok) return auth.response;
  if (hitRateLimit(`ai:${auth.session.sub}`, 30, 60_000)) {
    return NextResponse.json({ error: "AI rate limit exceeded. Please retry shortly." }, { status: 429 });
  }
  const parsed = await parseBody(req, aiAskSchema);
  if (!parsed.ok) return parsed.response;
  const { startupId, question } = parsed.data;
  const startup = await getStartupById(startupId);
  if (!startup) return badRequest("Startup not found");
  const report = analyze(startup);
  const answer = await answerWithRag(question, startup, report);
  return NextResponse.json({ answer, report });
}
