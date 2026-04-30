import { NextResponse } from "next/server";
import { hashPassword, createSession, setSessionCookie } from "@/lib/server/auth";
import { badRequest, parseBody } from "@/lib/server/api";
import { createUser, getUserByEmail } from "@/lib/server/db";
import type { UserRole } from "@/lib/types";
import { z } from "zod";

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2),
  role: z.enum(["investor", "startup", "bank", "admin"]),
});

export async function POST(req: Request) {
  const parsed = await parseBody(req, signupSchema);
  if (!parsed.ok) return parsed.response;
  const { email, password, name, role } = parsed.data as { email: string; password: string; name: string; role: UserRole };
  const existing = await getUserByEmail(email.toLowerCase().trim());
  if (existing) {
    return badRequest("Email already registered");
  }

  const user = {
    id: crypto.randomUUID(),
    email: email.toLowerCase().trim(),
    name: name.trim(),
    role,
    passwordHash: await hashPassword(password),
  };
  await createUser(user);
  const token = await createSession({ sub: user.id, email: user.email, role: user.role, name: user.name });
  await setSessionCookie(token);
  return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } });
}
