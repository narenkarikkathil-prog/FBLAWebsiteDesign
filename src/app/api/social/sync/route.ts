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
    return NextResponse.json({
      friendships: [],
      notifications: [],
      users: [],
      groups: [],
      boards: [],
      messages: [],
      userEvents: [],
    });
  }

  // Fetch active auth users so accounts deleted from Supabase Dashboard are immediately excluded
  let activeAuthIds: Set<string> | null = null;
  try {
    const { data: authList } = await admin.auth.admin.listUsers({ perPage: 500 });
    if (authList?.users) {
      activeAuthIds = new Set(authList.users.map((u) => u.id));
    }
  } catch {
    activeAuthIds = null;
  }

  const { data: rawUsers } = await admin
    .from("users")
    .select(
      "id, name, username, email, bio, avatar_color, age_range, interests, hobbies, audience_tags, access_needs, onboarding_completed",
    )
    .limit(100);

  const users = (rawUsers ?? []).filter(
    (u) => !activeAuthIds || activeAuthIds.has(String(u.id)),
  );

  // Best-effort cleanup of stale public.users rows whose auth user was deleted
  if (activeAuthIds && rawUsers) {
    const staleIds = rawUsers
      .map((u) => String(u.id))
      .filter((id) => !activeAuthIds!.has(id));
    if (staleIds.length > 0) {
      void admin.from("users").delete().in("id", staleIds);
    }
  }

  if (!UUID_REGEX.test(userId)) {
    return NextResponse.json({
      friendships: [],
      notifications: [],
      users,
      groups: [],
      boards: [],
      messages: [],
      userEvents: [],
    });
  }

  const [
    { data: friendships },
    { data: notifications },
    { data: memberRows },
    { data: createdGroups },
    { data: messages },
    { data: ownEvents },
    { data: sharedEvents },
  ] = await Promise.all([
    admin
      .from("friendships")
      .select("*")
      .or(`user_a.eq.${userId},user_b.eq.${userId}`),
    admin
      .from("user_notifications")
      .select("*")
      .eq("recipient_user_id", userId)
      .order("created_at", { ascending: false }),
    admin.from("group_members").select("group_id").eq("user_id", userId),
    admin.from("groups").select("*").eq("created_by", userId),
    admin
      .from("messages")
      .select("*")
      .or(`from_user.eq.${userId},to_user.eq.${userId}`)
      .order("created_at", { ascending: true }),
    admin.from("user_events").select("*").eq("user_id", userId),
    admin.from("user_events").select("*").in("visibility", ["friends", "group"]).limit(200),
  ]);

  const groupIdSet = new Set<string>();
  for (const r of memberRows ?? []) groupIdSet.add(String(r.group_id));
  for (const g of createdGroups ?? []) groupIdSet.add(String(g.id));
  const groupIds = Array.from(groupIdSet);

  let groups: Array<{
    id: string;
    name: string;
    description: string;
    created_by: string;
    member_ids: string[];
  }> = [];
  let boards: Array<{
    id: string;
    group_id: string;
    name: string;
    description: string;
    created_by?: string;
    items: Array<{ event_id: string; added_by: string; note?: string; created_at: string }>;
  }> = [];

  if (groupIds.length > 0) {
    const [{ data: groupRows }, { data: allMembers }, { data: boardRows }] = await Promise.all([
      admin.from("groups").select("*").in("id", groupIds),
      admin.from("group_members").select("group_id, user_id").in("group_id", groupIds),
      admin.from("boards").select("*").in("group_id", groupIds),
    ]);

    const membersByGroup = new Map<string, string[]>();
    for (const m of allMembers ?? []) {
      const uid = String(m.user_id);
      if (activeAuthIds && !activeAuthIds.has(uid)) continue;
      const gid = String(m.group_id);
      const list = membersByGroup.get(gid) ?? [];
      list.push(uid);
      membersByGroup.set(gid, list);
    }

    groups = (groupRows ?? [])
      .filter((g) => !activeAuthIds || activeAuthIds.has(String(g.created_by)))
      .map((g) => {
        const gid = String(g.id);
        const memberSet = new Set<string>(membersByGroup.get(gid) ?? []);
        if (g.created_by && (!activeAuthIds || activeAuthIds.has(String(g.created_by)))) {
          memberSet.add(String(g.created_by));
        }
        return {
          id: gid,
          name: String(g.name),
          description: String(g.description ?? ""),
          created_by: String(g.created_by),
          member_ids: Array.from(memberSet),
        };
      });

    const boardIds = (boardRows ?? []).map((b) => String(b.id));
    let itemsByBoard = new Map<
      string,
      Array<{ event_id: string; added_by: string; note?: string; created_at: string }>
    >();

    if (boardIds.length > 0) {
      const { data: itemRows } = await admin
        .from("board_items")
        .select("*")
        .in("board_id", boardIds);
      for (const it of itemRows ?? []) {
        const bid = String(it.board_id);
        const list = itemsByBoard.get(bid) ?? [];
        list.push({
          event_id: String(it.event_id),
          added_by: String(it.added_by),
          note: it.note ? String(it.note) : undefined,
          created_at: String(it.created_at),
        });
        itemsByBoard.set(bid, list);
      }
    }

    boards = (boardRows ?? []).map((b) => {
      const bid = String(b.id);
      return {
        id: bid,
        group_id: String(b.group_id),
        name: String(b.name),
        description: String(b.description ?? ""),
        created_by: b.created_by ? String(b.created_by) : undefined,
        items: itemsByBoard.get(bid) ?? [],
      };
    });
  }

  const eventMap = new Map<string, Record<string, unknown>>();
  for (const ue of sharedEvents ?? []) eventMap.set(`${ue.user_id}|${ue.event_id}`, ue);
  for (const ue of ownEvents ?? []) eventMap.set(`${ue.user_id}|${ue.event_id}`, ue);

  const filteredFriendships = (friendships ?? []).filter(
    (f) =>
      !activeAuthIds ||
      (activeAuthIds.has(String(f.user_a)) && activeAuthIds.has(String(f.user_b))),
  );
  const filteredMessages = (messages ?? []).filter(
    (m) =>
      !activeAuthIds ||
      (activeAuthIds.has(String(m.from_user)) && activeAuthIds.has(String(m.to_user))),
  );

  return NextResponse.json({
    friendships: filteredFriendships,
    notifications: notifications ?? [],
    users,
    groups,
    boards,
    messages: filteredMessages,
    userEvents: Array.from(eventMap.values()),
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
        | "dismiss_notification"
        | "create_group"
        | "delete_group"
        | "create_board"
        | "delete_board"
        | "pin_to_board"
        | "unpin_from_board"
        | "send_message"
        | "upsert_user_event";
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
      group?: { id: string; name: string; description: string; created_by: string; member_ids: string[] };
      groupId?: string;
      board?: { id: string; group_id: string; name: string; description: string; created_by?: string };
      boardId?: string;
      boardItem?: { board_id: string; event_id: string; added_by: string; note?: string; created_at?: string };
      eventId?: string;
      message?: {
        id: string;
        from_user: string;
        to_user: string;
        text: string;
        shared_event_id?: string | null;
        created_at?: string;
      };
      userEvent?: {
        user_id: string;
        event_id: string;
        starred: boolean;
        bookmarked: boolean;
        signed_up: boolean;
        visibility: string;
        group_id?: string | null;
        updated_at?: string;
      };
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
    } else if (
      body.action === "unfriend" &&
      body.userA &&
      body.userB &&
      UUID_REGEX.test(body.userA) &&
      UUID_REGEX.test(body.userB)
    ) {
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
    } else if (body.action === "create_group" && body.group) {
      const g = body.group;
      if (UUID_REGEX.test(g.id) && UUID_REGEX.test(g.created_by)) {
        await admin.from("groups").upsert({
          id: g.id,
          name: g.name,
          description: g.description,
          created_by: g.created_by,
        });
        const memberRows = Array.from(new Set([g.created_by, ...g.member_ids]))
          .filter((id) => UUID_REGEX.test(id))
          .map((uid) => ({
            group_id: g.id,
            user_id: uid,
            role: uid === g.created_by ? "owner" : "member",
          }));
        if (memberRows.length > 0) {
          await admin.from("group_members").upsert(memberRows, { onConflict: "group_id,user_id" });
        }
      }
    } else if (body.action === "delete_group" && body.groupId && UUID_REGEX.test(body.groupId)) {
      await admin.from("groups").delete().eq("id", body.groupId);
    } else if (body.action === "create_board" && body.board) {
      const b = body.board;
      if (UUID_REGEX.test(b.id) && UUID_REGEX.test(b.group_id)) {
        await admin.from("boards").upsert({
          id: b.id,
          group_id: b.group_id,
          name: b.name,
          description: b.description,
          created_by: b.created_by && UUID_REGEX.test(b.created_by) ? b.created_by : null,
        });
      }
    } else if (body.action === "delete_board" && body.boardId && UUID_REGEX.test(body.boardId)) {
      await admin.from("boards").delete().eq("id", body.boardId);
    } else if (body.action === "pin_to_board" && body.boardItem) {
      const it = body.boardItem;
      if (UUID_REGEX.test(it.board_id) && UUID_REGEX.test(it.added_by)) {
        await admin.from("board_items").upsert(
          {
            board_id: it.board_id,
            event_id: it.event_id,
            added_by: it.added_by,
            note: it.note ?? null,
            created_at: it.created_at ?? new Date().toISOString(),
          },
          { onConflict: "board_id,event_id" },
        );
      }
    } else if (
      body.action === "unpin_from_board" &&
      body.boardId &&
      body.eventId &&
      UUID_REGEX.test(body.boardId)
    ) {
      await admin
        .from("board_items")
        .delete()
        .eq("board_id", body.boardId)
        .eq("event_id", body.eventId);
    } else if (body.action === "send_message" && body.message) {
      const m = body.message;
      if (UUID_REGEX.test(m.from_user) && UUID_REGEX.test(m.to_user)) {
        await admin.from("messages").upsert({
          id: UUID_REGEX.test(m.id) ? m.id : undefined,
          from_user: m.from_user,
          to_user: m.to_user,
          text: m.text,
          shared_event_id: m.shared_event_id ?? null,
          created_at: m.created_at ?? new Date().toISOString(),
        });
      }
    } else if (body.action === "upsert_user_event" && body.userEvent) {
      const ue = body.userEvent;
      if (UUID_REGEX.test(ue.user_id)) {
        await admin.from("user_events").upsert(
          {
            user_id: ue.user_id,
            event_id: ue.event_id,
            starred: ue.starred,
            bookmarked: ue.bookmarked,
            signed_up: ue.signed_up,
            visibility: ue.visibility,
            group_id: ue.group_id && UUID_REGEX.test(ue.group_id) ? ue.group_id : null,
            updated_at: ue.updated_at ?? new Date().toISOString(),
          },
          { onConflict: "user_id,event_id" },
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 400 });
  }
}
