import type { ChatMessage, Investment, LoanRequest, Startup, User, UserRole } from "./types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? "Request failed");
  }
  return res.json() as Promise<T>;
}

export const api = {
  auth: {
    me: () => request<{ user: User }>("/api/auth/me"),
    login: (email: string, password: string) => request<{ user: User }>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
    signup: (email: string, password: string, name: string, role: UserRole) =>
      request<{ user: User }>("/api/auth/signup", { method: "POST", body: JSON.stringify({ email, password, name, role }) }),
    logout: () => request<{ ok: boolean }>("/api/auth/logout", { method: "POST" }),
  },
  users: {
    list: () => request<{ users: User[] }>("/api/users"),
    remove: (id: string) => request<{ ok: boolean }>(`/api/users/${id}`, { method: "DELETE" }),
  },
  startups: {
    list: (scope?: "approved" | "mine") => request<{ startups: Startup[] }>(`/api/startups${scope ? `?scope=${scope}` : ""}`),
    get: (id: string) => request<{ startup: Startup }>(`/api/startups/${id}`),
    create: (startup: Partial<Startup>) => request<{ startup: Startup }>("/api/startups", { method: "POST", body: JSON.stringify(startup) }),
    update: (id: string, updates: Partial<Startup>) => request<{ ok: boolean }>(`/api/startups/${id}`, { method: "PATCH", body: JSON.stringify(updates) }),
  },
  loans: {
    list: (scope?: "mine") => request<{ loans: LoanRequest[] }>(`/api/loans${scope ? `?scope=${scope}` : ""}`),
    create: (loan: Partial<LoanRequest>) => request<{ loan: LoanRequest }>("/api/loans", { method: "POST", body: JSON.stringify(loan) }),
    update: (id: string, status: "approved" | "rejected") =>
      request<{ ok: boolean }>(`/api/loans/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  },
  investments: {
    listMine: () => request<{ investments: Investment[] }>("/api/investments?scope=mine"),
    listAll: () => request<{ investments: Investment[] }>("/api/investments"),
    create: (data: Partial<Investment>) => request<{ investment: Investment }>("/api/investments", { method: "POST", body: JSON.stringify(data) }),
  },
  chats: {
    between: (userId: string) => request<{ chats: ChatMessage[] }>(`/api/chats?with=${userId}`),
    send: (receiverId: string, content: string) =>
      request<{ message: ChatMessage }>("/api/chats", { method: "POST", body: JSON.stringify({ receiverId, content }) }),
  },
  ai: {
    ask: (startupId: string, question: string) =>
      request<{ answer: string }>("/api/ai/ask", { method: "POST", body: JSON.stringify({ startupId, question }) }),
  },
};
