export type InstagramMediaType = "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";

export type InstagramPost = {
  id: string;
  caption?: string;
  mediaType: InstagramMediaType;
  mediaUrl: string;
  thumbnailUrl?: string;
  permalink: string;
  timestamp: string;
};

const GRAPH_URL = "https://graph.instagram.com/v22.0";
const FIELDS = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";

const FB_GRAPH_URL = "https://graph.facebook.com/v22.0";

/**
 * Adresse für die letzten Beiträge. Zwei Zugänge sind möglich:
 * 1. INSTAGRAM_ACCESS_TOKEN (Instagram-Login), falls gesetzt.
 * 2. Sonst der Zugang, mit dem auch automatisch gepostet wird
 *    (META_GRAPH_TOKEN + INSTAGRAM_BUSINESS_ACCOUNT_ID). Der ist auf dem Server vorhanden.
 */
function mediaUrl(limit: number): string | null {
  const igToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (igToken) {
    return `${GRAPH_URL}/me/media?fields=${FIELDS}&limit=${limit}&access_token=${igToken}`;
  }
  const pageToken = process.env.META_GRAPH_TOKEN || process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  const igId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;
  if (pageToken && igId) {
    return `${FB_GRAPH_URL}/${igId}/media?fields=${FIELDS}&limit=${limit}&access_token=${pageToken}`;
  }
  return null;
}

export async function getInstagramPosts(limit = 12): Promise<InstagramPost[]> {
  const url = mediaUrl(limit);
  if (!url) return [];

  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });

    if (!res.ok) {
      console.error("[instagram] fetch failed:", res.status, await res.text().catch(() => ""));
      return [];
    }

    const data = await res.json();
    const posts: InstagramPost[] = (data.data ?? [])
      .filter((p: { media_type: InstagramMediaType; thumbnail_url?: string }) =>
        p.media_type !== "VIDEO" || p.thumbnail_url
      )
      .map((p: {
        id: string;
        caption?: string;
        media_type: InstagramMediaType;
        media_url: string;
        thumbnail_url?: string;
        permalink: string;
        timestamp: string;
      }) => ({
        id: p.id,
        caption: p.caption,
        mediaType: p.media_type,
        mediaUrl: p.media_url,
        thumbnailUrl: p.thumbnail_url,
        permalink: p.permalink,
        timestamp: p.timestamp,
      }));

    return posts;
  } catch (err) {
    console.error("[instagram] error:", err);
    return [];
  }
}

export async function refreshInstagramToken(token: string): Promise<{ access_token: string; expires_in: number } | null> {
  const url = `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${token}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
