import { NextResponse } from "next/server";
import { getSession } from "./auth";
import type { UserRole } from "@/lib/types";
import type { z } from "zod";

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function unauthorized(message = "Unauthorized") {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function forbidden(message = "Forbidden") {
  return NextResponse.json({ error: message }, { status: 403 });
}

export function serverError(message = "Server error") {
  return NextResponse.json({ error: message }, { status: 500 });
}

export async function parseBody<T extends z.ZodTypeAny>(req: Request, schema: T) {
  const raw = await req.json().catch(() => null);
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false as const, response: badRequest(parsed.error.issues[0]?.message ?? "Invalid request body") };
  return { ok: true as const, data: parsed.data as z.infer<T> };
}

export async function requireSession(roles?: UserRole[]) {
  const session = await getSession();
  if (!session) return { ok: false as const, response: unauthorized() };
  if (roles && !roles.includes(session.role)) return { ok: false as const, response: forbidden() };
  return { ok: true as const, session };
}
