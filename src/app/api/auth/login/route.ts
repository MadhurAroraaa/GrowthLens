import { NextResponse } from "next/server";
import { parseBody, unauthorized } from "@/lib/server/api";
import { getUserByEmail } from "@/lib/server/db";
import { createSession, setSessionCookie, verifyPassword } from "@/lib/server/auth";
import { z } from "zod";
import { hitRateLimit } from "@/lib/server/rateLimit";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  const parsed = await parseBody(req, loginSchema);
  if (!parsed.ok) return parsed.response;
  const { email, password } = parsed.data;
  if (hitRateLimit(`login:${email.toLowerCase()}`, 10, 60_000)) {
    return unauthorized("Too many login attempts. Try again in a minute.");
  }
  const user = await getUserByEmail(email.toLowerCase());
  if (!user) return unauthorized("Invalid email or password");
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return unauthorized("Invalid email or password");
  const token = await createSession({ sub: user.id, email: user.email, role: user.role, name: user.name });
  await setSessionCookie(token);
  return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } });
}
