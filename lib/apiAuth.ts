import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import type { AdminSession } from "@/lib/types";

export async function requireAdmin(): Promise<
  { session: AdminSession; error: null } | { session: null; error: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { session, error: null };
}

export function badRequest(error: string, status = 400): NextResponse {
  return NextResponse.json({ error }, { status });
}

export async function readJson(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
