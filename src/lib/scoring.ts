import type { CategoryKey, CommunityEvent, PinSize, UserProfile } from "@/types/sunroom";

export interface ScoredEvent {
  event: CommunityEvent;
  score: number;
  size: PinSize;
  friendsGoing: number;
  breakdown: {
    interestMatch: number;
    audienceFit: number;
    dateProximity: number;
    priceFit: number;
    friendsGoingScore: number;
    categoryStarBoost: number;
  };
}

/**
 * Computes personalized relevance score per event:
 * score = 0.40*interestMatch + 0.20*audienceFit + 0.15*dateProximity
 *       + 0.10*priceFit + 0.10*friendsGoing + 0.05*categoryStarBoost
 * size  = score >= 0.75 ? 'L' : score >= 0.5 ? 'M' : 'S'
 */
export function computeEventScore(
  event: CommunityEvent,
  user: UserProfile | null,
  friendsGoingCount: number,
  starredCategories: Set<CategoryKey>,
  now: Date = new Date(),
): ScoredEvent {
  // 1. Interest match (0..1)
  let interestMatch = 0.5;
  if (user && user.interests.length > 0) {
    const matches = event.category.filter((cat) => user.interests.includes(cat)).length;
    const baseRatio = matches > 0 ? Math.min(1, 0.55 + matches * 0.35) : 0.15;

    // Bonus if user hobbies appear in event text
    const haystack = `${event.title} ${event.description}`.toLowerCase();
    const hobbyHit = user.hobbies.some((h) => haystack.includes(h.toLowerCase()));
    interestMatch = Math.min(1, baseRatio + (hobbyHit ? 0.2 : 0));
  }

  // 2. Audience & accessibility fit (0..1)
  let audienceFit = 0.5;
  if (user) {
    const userAudience = user.audience_tags.filter((t) => t !== "prefer_not_to_say");
    const userAccess = user.access_needs.filter((t) => t !== "prefer_not_to_say");
    const ageTag =
      user.age_range === "seniors_60_plus"
        ? "seniors_60_plus"
        : user.age_range === "under_18"
          ? "student"
          : null;

    const tagsToCheck = [...userAudience, ...(ageTag ? [ageTag] : [])];
    const audMatches = tagsToCheck.filter((t) => event.audience_tags.includes(t)).length;
    const accMatches = userAccess.filter((t) => event.access_needs.includes(t)).length;

    if (tagsToCheck.length === 0 && userAccess.length === 0) {
      audienceFit = 0.6;
    } else {
      const audPart = tagsToCheck.length > 0 ? Math.min(1, audMatches / Math.min(2, tagsToCheck.length)) : 0.6;
      const accPart = userAccess.length > 0 ? Math.min(1, accMatches / userAccess.length) : 0.6;
      audienceFit = userAccess.length > 0 ? audPart * 0.55 + accPart * 0.45 : audPart;
    }
  }

  // 3. Date proximity (0..1)
  const diffDays = (new Date(event.start_time).getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  let dateProximity = 0.25;
  if (diffDays >= -0.5 && diffDays <= 2) dateProximity = 1.0;
  else if (diffDays > 2 && diffDays <= 7) dateProximity = 0.82;
  else if (diffDays > 7 && diffDays <= 14) dateProximity = 0.58;
  else if (diffDays > 14 && diffDays <= 30) dateProximity = 0.38;

  // 4. Price fit (0..1)
  const priceFit = event.price === 0 ? 1.0 : event.price <= 15 ? 0.68 : 0.35;

  // 5. Friends going (0..1)
  const friendsGoingScore = Math.min(1, friendsGoingCount / 2);

  // 6. Category star boost (0..1)
  const categoryStarBoost = event.category.some((c) => starredCategories.has(c)) ? 1.0 : 0.0;

  const rawScore =
    0.40 * interestMatch +
    0.20 * audienceFit +
    0.15 * dateProximity +
    0.10 * priceFit +
    0.10 * friendsGoingScore +
    0.05 * categoryStarBoost;

  const score = Math.round(rawScore * 1000) / 1000;
  const size: PinSize = score >= 0.75 ? "L" : score >= 0.5 ? "M" : "S";

  return {
    event,
    score,
    size,
    friendsGoing: friendsGoingCount,
    breakdown: {
      interestMatch,
      audienceFit,
      dateProximity,
      priceFit,
      friendsGoingScore,
      categoryStarBoost,
    },
  };
}
