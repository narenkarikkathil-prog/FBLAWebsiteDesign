import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";
  if (!q) {
    return NextResponse.json({ user: null });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({ user: null, reason: "supabase_not_configured" });
  }

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Try public.users by email (works even before 004 migration adds username)
  const { data: byEmail } = await admin
    .from("users")
    .select("*")
    .ilike("email", q)
    .maybeSingle();

  if (byEmail) {
    return NextResponse.json({ user: byEmail });
  }

  // 2. Try public.users by username (if column exists)
  const { data: byUsername, error: usernameErr } = await admin
    .from("users")
    .select("*")
    .ilike("username", q)
    .maybeSingle();

  if (!usernameErr && byUsername) {
    return NextResponse.json({ user: byUsername });
  }

  // 3. Fallback: check auth.users directly so users who signed up before 004 migration are still found
  try {
    const { data: authList } = await admin.auth.admin.listUsers({ perPage: 200 });
    const matched = authList?.users?.find(
      (u) =>
        (u.email ?? "").toLowerCase() === q ||
        String(u.user_metadata?.username ?? "").toLowerCase() === q,
    );

    if (matched) {
      const profile = {
        id: matched.id,
        email: (matched.email ?? "").toLowerCase(),
        name: String(matched.user_metadata?.name ?? matched.email?.split("@")[0] ?? "Neighbor"),
        username: matched.user_metadata?.username
          ? String(matched.user_metadata.username).toLowerCase()
          : undefined,
        avatar_color: String(matched.user_metadata?.avatar_color ?? "#FA855A"),
        age_range: String(matched.user_metadata?.age_range ?? "prefer_not_to_say"),
        interests: ["food", "music"],
        hobbies: [],
        audience_tags: [],
        access_needs: [],
        onboarding_completed: true,
      };
      // Best-effort upsert into public.users
      await admin.from("users").upsert({
        id: profile.id,
        email: profile.email,
        name: profile.name,
        avatar_color: profile.avatar_color,
        age_range: profile.age_range,
        interests: profile.interests,
        onboarding_completed: true,
      });
      return NextResponse.json({ user: profile });
    }
  } catch {
    // Ignore admin list errors
  }

  return NextResponse.json({ user: null });
}
