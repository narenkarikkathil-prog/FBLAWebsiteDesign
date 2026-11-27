import { NextResponse } from "next/server";
import { runEventSync } from "@/lib/ingestion/sync";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const { report } = await runEventSync();
  return NextResponse.json({ ok: true, report });
}
