// Start.gg Events Service
// Periodically fetches live, upcoming, and recent tournaments from Start.gg's GraphQL API
// Caches results in memory; gracefully returns [] when no API key is set.

const STARTGG_GQL = "https://api.start.gg/gql/alpha";
const REFRESH_INTERVAL = 30 * 60 * 1000; // 30 minutes
const CACHE_DURATION = 28 * 60 * 1000;   // slightly shorter than interval

export interface StartggEvent {
  id: number;
  name: string;
  slug: string;
  url: string;
  startAt: number;        // unix seconds
  endAt: number | null;
  numAttendees: number;
  isOnline: boolean;
  venue: string | null;
  country: string | null;
  image: string | null;
  games: string[];        // unique videogame names
  events: { id: number; name: string; entrants: number }[];
  status: "live" | "upcoming" | "recent";
}

interface CacheState {
  live: StartggEvent[];
  upcoming: StartggEvent[];
  recent: StartggEvent[];
  fetchedAt: number;
  source: "startgg" | "none" | "error";
  message?: string;
}

let cache: CacheState = {
  live: [], upcoming: [], recent: [],
  fetchedAt: 0, source: "none",
};

const TOURNAMENT_FRAGMENT = `
  id name slug startAt endAt numAttendees isOnline
  venueAddress countryCode
  primaryImage { url }
  events {
    id name numEntrants
    videogame { id name }
  }
`;

async function gql(token: string, query: string, variables: Record<string, unknown> = {}) {
  const res = await fetch(STARTGG_GQL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`Start.gg HTTP ${res.status}`);
  return res.json() as Promise<any>;
}

function classify(t: any, now: number): StartggEvent["status"] {
  const start = t.startAt ?? 0;
  const end = t.endAt ?? 0;
  if (start <= now && (end === 0 || end >= now)) return "live";
  if (start > now) return "upcoming";
  return "recent";
}

function mapTournament(t: any, now: number): StartggEvent {
  const games = Array.from(
    new Set<string>(
      (t.events ?? [])
        .map((e: any) => e?.videogame?.name)
        .filter(Boolean)
    )
  );
  return {
    id: t.id,
    name: t.name,
    slug: t.slug,
    url: `https://www.start.gg/${t.slug}`,
    startAt: t.startAt,
    endAt: t.endAt ?? null,
    numAttendees: t.numAttendees ?? 0,
    isOnline: t.isOnline ?? false,
    venue: t.venueAddress ?? null,
    country: t.countryCode ?? null,
    image: t.primaryImage?.url ?? null,
    games,
    events: (t.events ?? []).map((e: any) => ({
      id: e.id,
      name: e.name,
      entrants: e.numEntrants ?? 0,
    })),
    status: classify(t, now),
  };
}

async function fetchEvents(): Promise<void> {
  const token = process.env.STARTGG_API_KEY;
  if (!token) {
    cache = { live: [], upcoming: [], recent: [], fetchedAt: Date.now(), source: "none", message: "No STARTGG_API_KEY configured" };
    return;
  }

  const now = Math.floor(Date.now() / 1000);
  const sevenDaysAgo = now - 7 * 86400;

  // Fetch live + recent (started in last 7 days)
  const liveQuery = `
    query LiveAndRecent($perPage: Int, $afterDate: Timestamp) {
      tournaments(query: {
        perPage: $perPage
        page: 1
        sortBy: "startAt desc"
        filter: { afterDate: $afterDate }
      }) {
        nodes { ${TOURNAMENT_FRAGMENT} }
      }
    }
  `;

  // Fetch upcoming (starting from now)
  const upcomingQuery = `
    query Upcoming($perPage: Int, $afterDate: Timestamp) {
      tournaments(query: {
        perPage: $perPage
        page: 1
        sortBy: "startAt asc"
        filter: { afterDate: $afterDate }
      }) {
        nodes { ${TOURNAMENT_FRAGMENT} }
      }
    }
  `;

  try {
    const [liveData, upcomingData] = await Promise.all([
      gql(token, liveQuery, { perPage: 30, afterDate: sevenDaysAgo }),
      gql(token, upcomingQuery, { perPage: 40, afterDate: now }),
    ]);

    const liveNodes: any[] = liveData?.data?.tournaments?.nodes ?? [];
    const upcomingNodes: any[] = upcomingData?.data?.tournaments?.nodes ?? [];

    // Deduplicate by id
    const seen = new Set<number>();
    const all: StartggEvent[] = [];
    for (const t of [...liveNodes, ...upcomingNodes]) {
      if (!t?.id || seen.has(t.id)) continue;
      seen.add(t.id);
      all.push(mapTournament(t, now));
    }

    const live = all.filter(e => e.status === "live");
    const upcoming = all.filter(e => e.status === "upcoming");
    const recent = all.filter(e => e.status === "recent");

    cache = { live, upcoming, recent, fetchedAt: Date.now(), source: "startgg" };
    console.log(`[StartGG] Fetched ${live.length} live, ${upcoming.length} upcoming, ${recent.length} recent events`);
  } catch (err) {
    console.error("[StartGG] Fetch error:", err);
    // Keep old cache if available, just flag error
    cache = {
      ...cache,
      source: "error",
      fetchedAt: Date.now(),
      message: String(err),
    };
  }
}

export function getStartggCache(): CacheState {
  return cache;
}

export function isCacheStale(): boolean {
  return Date.now() - cache.fetchedAt > CACHE_DURATION;
}

export function startStartggScheduler(): void {
  const token = process.env.STARTGG_API_KEY;
  if (!token) {
    console.log("[StartGG] No STARTGG_API_KEY set — scheduler inactive");
    return;
  }
  console.log("[StartGG] Starting event scheduler (30-min refresh)...");
  fetchEvents();
  setInterval(fetchEvents, REFRESH_INTERVAL);
}
