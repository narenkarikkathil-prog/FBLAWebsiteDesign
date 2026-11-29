import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get("userId")?.trim() ?? "";
  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json({ friendships: [], notifications: [], users: [] });
  }

  const { data: users } = await admin
    .from("users")
    .select("id, name, username, email, bio, avatar_color, age_range, interests, hobbies, audience_tags, access_needs, onboarding_completed")
    .limit(100);

  if (!UUID_REGEX.test(userId)) {
    return NextResponse.json({ friendships: [], notifications: [], users: users ?? [] });
  }

  const [{ data: friendships }, { data: notifications }] = await Promise.all([
    admin
      .from("friendships")
      .select("*")
      .or(`user_a.eq.${userId},user_b.eq.${userId}`),
    admin
      .from("user_notifications")
      .select("*")
      .eq("recipient_user_id", userId)
      .order("created_at", { ascending: false }),
  ]);

  return NextResponse.json({
    friendships: friendships ?? [],
    notifications: notifications ?? [],
    users: users ?? [],
  });
}

export async function POST(req: NextRequest) {
  const admin = getAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: false, reason: "supabase_not_configured" });
  }

  try {
    const body = (await req.json()) as {
      action:
        | "create_friendship"
        | "accept_friendship"
        | "decline_friendship"
        | "unfriend"
        | "create_notification"
        | "dismiss_notification";
      friendship?: { id: string; user_a: string; user_b: string; status: string };
      friendshipId?: string;
      userA?: string;
      userB?: string;
      notification?: {
        id: string;
        recipient_user_id: string;
        sender_user_id: string;
        sender_name: string;
        sender_email?: string | null;
        type: string;
        message: string;
        related_id?: string | null;
        read?: boolean;
        created_at?: string;
      };
      notificationId?: string;
    };

    if (body.action === "create_friendship" && body.friendship) {
      const f = body.friendship;
      if (UUID_REGEX.test(f.user_a) && UUID_REGEX.test(f.user_b)) {
        await admin.from("friendships").upsert(
          { id: f.id, user_a: f.user_a, user_b: f.user_b, status: f.status },
          { onConflict: "user_a,user_b" },
        );
      }
    } else if (body.action === "accept_friendship" && body.friendshipId && UUID_REGEX.test(body.friendshipId)) {
      await Promise.all([
        admin.from("friendships").update({ status: "accepted" }).eq("id", body.friendshipId),
        admin
          .from("user_notifications")
          .delete()
          .eq("related_id", body.friendshipId)
          .eq("type", "friend_request"),
      ]);
    } else if (body.action === "decline_friendship" && body.friendshipId && UUID_REGEX.test(body.friendshipId)) {
      await Promise.all([
        admin.from("friendships").delete().eq("id", body.friendshipId),
        admin
          .from("user_notifications")
          .delete()
          .eq("related_id", body.friendshipId)
          .eq("type", "friend_request"),
      ]);
    } else if (body.action === "unfriend" && body.userA && body.userB && UUID_REGEX.test(body.userA) && UUID_REGEX.test(body.userB)) {
      await admin
        .from("friendships")
        .delete()
        .or(`and(user_a.eq.${body.userA},user_b.eq.${body.userB}),and(user_a.eq.${body.userB},user_b.eq.${body.userA})`);
    } else if (body.action === "create_notification" && body.notification) {
      const n = body.notification;
      if (UUID_REGEX.test(n.recipient_user_id) && UUID_REGEX.test(n.sender_user_id)) {
        await admin.from("user_notifications").upsert({
          id: n.id,
          recipient_user_id: n.recipient_user_id,
          sender_user_id: n.sender_user_id,
          sender_name: n.sender_name,
          sender_email: n.sender_email ?? null,
          type: n.type,
          message: n.message,
          related_id: n.related_id ?? null,
          read: n.read ?? false,
          created_at: n.created_at ?? new Date().toISOString(),
        });
      }
    } else if (body.action === "dismiss_notification" && body.notificationId && UUID_REGEX.test(body.notificationId)) {
      await admin.from("user_notifications").delete().eq("id", body.notificationId);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 400 });
  }
}
