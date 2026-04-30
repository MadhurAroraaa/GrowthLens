import { NextResponse } from "next/server";
import type { ChatMessage } from "@/lib/types";
import { badRequest, parseBody, requireSession } from "@/lib/server/api";
import { createChat, listChatsBetween } from "@/lib/server/db";
import { z } from "zod";

const sendMessageSchema = z.object({
  receiverId: z.string().min(1),
  content: z.string().min(1),
});

export async function GET(req: Request) {
  const auth = await requireSession();
  if (!auth.ok) return auth.response;
  const { searchParams } = new URL(req.url);
  const withUser = searchParams.get("with");
  if (!withUser) return NextResponse.json({ chats: [] });
  const chats = await listChatsBetween(auth.session.sub, withUser);
  return NextResponse.json({ chats });
}

export async function POST(req: Request) {
  const auth = await requireSession();
  if (!auth.ok) return auth.response;
  const parsed = await parseBody(req, sendMessageSchema);
  if (!parsed.ok) return parsed.response;
  const { receiverId, content } = parsed.data;
  const msg: ChatMessage = {
    id: crypto.randomUUID(),
    senderId: auth.session.sub,
    receiverId,
    content: content.trim(),
    timestamp: new Date().toISOString(),
  };
  await createChat(msg);
  return NextResponse.json({ message: msg });
}
