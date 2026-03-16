import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ExternalLink, MapPin, Users, Calendar, Trophy,
  Wifi, Globe, ChevronRight, Star, Gamepad2, Search,
  Filter, Radio, Clock, History, RefreshCw, AlertCircle
} from "lucide-react";

const STARTGG_BROWSE = "https://www.start.gg/tournaments";

// ── Types ─────────────────────────────────────────────────────────────────
interface StartggEvent {
  id: number;
  name: string;
  slug: string;
  url: string;
  startAt: number;
  endAt: number | null;
  numAttendees: number;
  isOnline: boolean;
  venue: string | null;
  country: string | null;
  image: string | null;
  games: string[];
  events: { id: number; name: string; entrants: number }[];
  status: "live" | "upcoming" | "recent";
}

interface StartggResponse {
  live: StartggEvent[];
  upcoming: StartggEvent[];
  recent: StartggEvent[];
  source: "startgg" | "none" | "error";
  fetchedAt: number;
  stale: boolean;
  message?: string;
}

// ── Curated fallback events ───────────────────────────────────────────────
interface EventItem {
  id: number;
  name: string;
  game: string;
  image: string;
  startDate: string;
  endDate: string;
  isOnline: boolean;
  location: string;
  entrants: number;
  prize: string | null;
  featured: boolean;
  url: string;
  subEvents: string[];
  status: "live" | "upcoming" | "recent";
}

const CURATED: EventItem[] = [
  { id: 101, name: "Smash Summit 17", game: "Super Smash Bros. Ultimate", image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80", startDate: "2025-04-18", endDate: "2025-04-20", isOnline: false, location: "Los Angeles, CA", entrants: 64, prize: "$10,000", featured: true, url: "https://www.start.gg/tournament/smash-summit-17", subEvents: ["Singles", "Doubles"], status: "upcoming" },
  { id: 102, name: "CEO 2025", game: "Street Fighter 6", image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80", startDate: "2025-06-20", endDate: "2025-06-22", isOnline: false, location: "Orlando, FL", entrants: 512, prize: "$5,000", featured: true, url: "https://www.start.gg/tournament/ceo-2025", subEvents: ["SF6 Pro", "SF6 Amateur", "Tekken 8", "MK1"], status: "upcoming" },
  { id: 103, name: "Weekly Bracket — Tekken 8", game: "Tekken 8", image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80", startDate: "2025-04-09", endDate: "2025-04-09", isOnline: true, location: "Online (Global)", entrants: 128, prize: "$250", featured: false, url: "https://www.start.gg/tournament/weekly-bracket-tekken-8", subEvents: ["Tekken 8 Open"], status: "upcoming" },
  { id: 104, name: "Evo Japan 2025", game: "Guilty Gear Strive", image: "https://images.unsplash.com/photo-1552820728-8b83bb6b2b0c?auto=format&fit=crop&w=800&q=80", startDate: "2025-04-25", endDate: "2025-04-27", isOnline: false, location: "Tokyo, Japan", entrants: 2048, prize: "$25,000", featured: true, url: "https://www.start.gg/tournament/evo-japan-2025", subEvents: ["GGST", "SF6", "Tekken 8"], status: "upcoming" },
  { id: 105, name: "Genesis 11", game: "Super Smash Bros. Ultimate", image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80", startDate: "2025-05-02", endDate: "2025-05-04", isOnline: false, location: "San Jose, CA", entrants: 1500, prize: "$20,000", featured: true, url: "https://www.start.gg/tournament/genesis-11", subEvents: ["SSBU Singles", "SSBU Doubles", "Melee Singles"], status: "upcoming" },
  { id: 106, name: "Combo Breaker 2025", game: "Mortal Kombat 1", image: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=800&q=80", startDate: "2025-05-23", endDate: "2025-05-25", isOnline: false, location: "Chicago, IL", entrants: 800, prize: "$8,000", featured: false, url: "https://www.start.gg/tournament/combo-breaker-2025", subEvents: ["MK1 Pro", "SF6", "GGST"], status: "upcoming" },
  { id: 107, name: "DBFZ World Tour Finals", game: "Dragon Ball FighterZ", image: "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=800&q=80", startDate: "2025-04-12", endDate: "2025-04-13", isOnline: false, location: "Paris, France", entrants: 256, prize: "$30,000", featured: true, url: "https://www.start.gg/tournament/dbfz-world-tour-finals-2025", subEvents: ["DBFZ Open"], status: "upcoming" },
  { id: 108, name: "Rocket League Spring Open", game: "Rocket League", image: "https://cdn.akamai.steamstatic.com/steam/apps/252950/header.jpg", startDate: "2025-04-15", endDate: "2025-04-15", isOnline: true, location: "Online (NA)", entrants: 64, prize: "$500", featured: false, url: "https://www.start.gg/tournament/rl-spring-open-2025", subEvents: ["3v3 Open", "2v2 Open"], status: "upcoming" },
  { id: 109, name: "EVO 2025", game: "Multiple Games", image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80", startDate: "2025-08-01", endDate: "2025-08-03", isOnline: false, location: "Las Vegas, NV", entrants: 10000, prize: "$100,000+", featured: true, url: "https://www.start.gg/tournament/evo-2025", subEvents: ["SF6", "Tekken 8", "GGST", "MK1", "DBFZ"], status: "upcoming" },
  { id: 110, name: "Valorant Community Cup Spring", game: "Valorant", image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80", startDate: "2025-04-19", endDate: "2025-04-19", isOnline: true, location: "Online (EU)", entrants: 32, prize: "$1,000", featured: false, url: "https://www.start.gg/tournament/valorant-cup-spring-2025", subEvents: ["5v5 Open"], status: "upcoming" },
  { id: 111, name: "Pound 2025", game: "Super Smash Bros. Melee", image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80", startDate: "2025-05-09", endDate: "2025-05-11", isOnline: false, location: "Washington, D.C.", entrants: 1200, prize: "$15,000", featured: false, url: "https://www.start.gg/tournament/pound-2025", subEvents: ["Melee Singles", "Melee Doubles", "SSBU Singles"], status: "upcoming" },
  { id: 112, name: "Smash Factor 10", game: "Super Smash Bros.", image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80", startDate: "2025-03-07", endDate: "2025-03-09", isOnline: false, location: "Guadalajara, Mexico", entrants: 900, prize: "$12,000", featured: false, url: "https://www.start.gg/tournament/smash-factor-10", subEvents: ["SSBU Singles", "SSBU Doubles"], status: "recent" },
];

// ── Helpers ───────────────────────────────────────────────────────────────
function fmtDate(unix: number) {
  return new Date(unix * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
function fmtDateStr(s: string) {
  return new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 2) return "just now";
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

// ── Live Event Card (Start.gg real data) ──────────────────────────────────
function LiveCard({ ev }: { ev: StartggEvent }) {
  return (
    <a href={ev.url} target="_blank" rel="noopener noreferrer" data-testid={`card-live-${ev.id}`} className="block">
      <Card className="bg-card/60 border-red-500/40 overflow-hidden group hover-elevate relative">
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-red-500 to-orange-400 animate-pulse" />
        {ev.image && (
          <div className="relative h-32 overflow-hidden">
            <img src={ev.image} alt={ev.name} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
            <Badge className="absolute top-2 left-2 bg-red-500 text-white border-0 animate-pulse text-xs gap-1">
              <Radio className="w-3 h-3" />LIVE
            </Badge>
          </div>
        )}
        {!ev.image && (
          <div className="h-12 flex items-center px-3 gap-2">
            <Badge className="bg-red-500 text-white border-0 animate-pulse text-xs gap-1">
              <Radio className="w-3 h-3" />LIVE
            </Badge>
          </div>
        )}
        <CardContent className="p-3 space-y-1.5">
          <h3 className="text-white font-bold text-sm line-clamp-2 leading-tight">{ev.name}</h3>
          {ev.games.length > 0 && <p className="text-xs text-muted-foreground">{ev.games.slice(0, 2).join(", ")}</p>}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              {ev.isOnline ? <Wifi className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
              {ev.isOnline ? "Online" : (ev.country || ev.venue?.split(",").pop()?.trim() || "LAN")}
            </span>
            <span className="flex items-center gap-1 text-primary font-medium">
              <Users className="w-3 h-3" />{ev.numAttendees?.toLocaleString() || "—"}
            </span>
          </div>
          {ev.events.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {ev.events.slice(0, 3).map(e => (
                <span key={e.id} className="text-xs bg-white/5 border border-white/10 rounded px-1.5 py-0.5 text-white/60">{e.name}</span>
              ))}
              {ev.events.length > 3 && <span className="text-xs text-white/30">+{ev.events.length - 3}</span>}
            </div>
          )}
        </CardContent>
        <CardFooter className="p-3 pt-0">
          <Button size="sm" className="w-full gap-1 h-7 text-xs bg-red-500 hover:bg-red-600 border-0">
            Watch Live <ExternalLink className="w-3 h-3" />
          </Button>
        </CardFooter>
      </Card>
    </a>
  );
}

// ── Upcoming Event Card (Start.gg real data) ──────────────────────────────
function UpcomingCard({ ev }: { ev: StartggEvent }) {
  return (
    <a href={ev.url} target="_blank" rel="noopener noreferrer" data-testid={`card-upcoming-${ev.id}`} className="block">
      <Card className="bg-card/50 border-white/10 overflow-hidden group hover-elevate flex flex-col">
        {ev.image && (
          <div className="relative h-32 overflow-hidden flex-shrink-0">
            <img src={ev.image} alt={ev.name} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
            <div className="absolute bottom-2 left-2.5 right-2.5">
              <p className="text-white/60 text-xs truncate">{ev.games.slice(0, 2).join(", ")}</p>
              <h3 className="text-white font-bold text-sm leading-tight line-clamp-2">{ev.name}</h3>
            </div>
          </div>
        )}
        {!ev.image && (
          <CardContent className="p-3 pb-1">
            <p className="text-white/60 text-xs">{ev.games.slice(0, 2).join(", ")}</p>
            <h3 className="text-white font-bold text-sm leading-tight">{ev.name}</h3>
          </CardContent>
        )}
        <CardContent className="p-3 flex-1 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="w-3 h-3 flex-shrink-0" />{fmtDate(ev.startAt)}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {ev.isOnline ? <Wifi className="w-3 h-3 flex-shrink-0" /> : <MapPin className="w-3 h-3 flex-shrink-0" />}
            <span className="truncate">{ev.isOnline ? "Online" : (ev.venue || ev.country || "LAN")}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Users className="w-3 h-3" />{ev.numAttendees?.toLocaleString() || "—"} registered
          </div>
          {ev.events.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {ev.events.slice(0, 3).map(e => (
                <span key={e.id} className="text-xs bg-white/5 border border-white/10 rounded px-1.5 py-0.5 text-white/60">{e.name}</span>
              ))}
              {ev.events.length > 3 && <span className="text-xs text-white/30">+{ev.events.length - 3}</span>}
            </div>
          )}
        </CardContent>
        <CardFooter className="p-3 pt-0">
          <Button size="sm" variant="outline" className="w-full gap-1 h-7 text-xs border-primary/40 text-primary hover:bg-primary/10">
            Register <ExternalLink className="w-3 h-3" />
          </Button>
        </CardFooter>
      </Card>
    </a>
  );
}

// ── Curated Fallback Card ─────────────────────────────────────────────────
function CuratedCard({ ev }: { ev: EventItem }) {
  return (
    <a href={ev.url} target="_blank" rel="noopener noreferrer" data-testid={`card-curated-${ev.id}`} className="block">
      <Card className="bg-card/50 border-white/10 overflow-hidden group hover-elevate flex flex-col">
        <div className="relative h-32 overflow-hidden flex-shrink-0">
          <img src={ev.image} alt={ev.name} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
          <div className="absolute top-2 left-2 flex gap-1">
            {ev.isOnline
              ? <Badge className="bg-blue-500/20 text-blue-400 border border-blue-500/30 text-xs"><Wifi className="w-3 h-3 mr-1" />Online</Badge>
              : <Badge className="bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs"><MapPin className="w-3 h-3 mr-1" />LAN</Badge>}
            {ev.featured && <Badge className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs"><Star className="w-3 h-3 mr-1" />Featured</Badge>}
          </div>
          <div className="absolute bottom-2 left-2.5 right-2.5">
            <p className="text-white/60 text-xs truncate">{ev.game}</p>
            <h3 className="text-white font-bold text-sm leading-tight line-clamp-2">{ev.name}</h3>
          </div>
        </div>
        <CardContent className="p-3 flex-1 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="w-3 h-3" />{fmtDateStr(ev.startDate)}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Globe className="w-3 h-3 flex-shrink-0" /><span className="truncate">{ev.location}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1 text-xs text-muted-foreground"><Users className="w-3 h-3" />{ev.entrants.toLocaleString()}</span>
            {ev.prize && <span className="flex items-center gap-1 text-xs font-bold text-primary"><Trophy className="w-3 h-3" />{ev.prize}</span>}
          </div>
          {ev.subEvents.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {ev.subEvents.slice(0, 3).map(e => (
                <span key={e} className="text-xs bg-white/5 border border-white/10 rounded px-1.5 py-0.5 text-white/60">{e}</span>
              ))}
              {ev.subEvents.length > 3 && <span className="text-xs text-white/30">+{ev.subEvents.length - 3}</span>}
            </div>
          )}
        </CardContent>
        <CardFooter className="p-3 pt-0">
          <Button size="sm" variant="outline" className="w-full gap-1 h-7 text-xs border-primary/40 text-primary hover:bg-primary/10">
            View on Start.gg <ExternalLink className="w-3 h-3" />
          </Button>
        </CardFooter>
      </Card>
    </a>
  );
}

// ── Section Header ────────────────────────────────────────────────────────
function SectionHeader({ icon: Icon, label, count, color }: { icon: any; label: string; count: number; color: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-4">
      <Icon className={`w-5 h-5 ${color}`} />
      <h2 className="text-xl font-bold text-white">{label}</h2>
      <Badge className="bg-white/10 text-white/60 border-white/20 text-xs">{count}</Badge>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────
export default function Events() {
  const [search, setSearch] = useState("");
  const [onlineOnly, setOnlineOnly] = useState(false);

  const { data, isLoading } = useQuery<StartggResponse>({
    queryKey: ["/api/events/startgg"],
    refetchInterval: 5 * 60 * 1000,
  });

  const hasLive = data?.source === "startgg" && (data.live?.length ?? 0) > 0;
  const hasUpcoming = data?.source === "startgg" && (data.upcoming?.length ?? 0) > 0;
  const hasReal = data?.source === "startgg";

  function filterReal(list: StartggEvent[]) {
    return list.filter(ev => {
      if (onlineOnly && !ev.isOnline) return false;
      if (search) {
        const q = search.toLowerCase();
        return ev.name.toLowerCase().includes(q) || ev.games.some(g => g.toLowerCase().includes(q));
      }
      return true;
    });
  }
  function filterCurated(list: EventItem[]) {
    return list.filter(ev => {
      if (onlineOnly && !ev.isOnline) return false;
      if (search) {
        const q = search.toLowerCase();
        return ev.name.toLowerCase().includes(q) || ev.game.toLowerCase().includes(q);
      }
      return true;
    });
  }

  const live = filterReal(data?.live ?? []);
  const upcoming = filterReal(data?.upcoming ?? []);
  const recent = filterReal(data?.recent ?? []);
  const curated = filterCurated(CURATED);

  const totalCount = hasReal
    ? (data!.live?.length ?? 0) + (data!.upcoming?.length ?? 0) + (data!.recent?.length ?? 0)
    : curated.length;

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">

      {/* Hero */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-3 bg-primary/20 rounded-full mb-5 ring-1 ring-primary/50">
          <Trophy className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-display font-black text-white mb-3 uppercase tracking-tight">
          Esports <span className="gradient-text">Events</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
          Live, upcoming, and recent tournaments from the competitive gaming world — pulled directly from Start.gg.
        </p>

        <a href={STARTGG_BROWSE} target="_blank" rel="noopener noreferrer" data-testid="link-startgg-banner">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-primary/20 to-primary/5 border border-primary/40 rounded-xl hover:border-primary/70 transition-colors cursor-pointer group">
            <Gamepad2 className="w-5 h-5 text-primary" />
            <div className="text-left">
              <p className="text-white font-semibold text-sm">Powered by Start.gg</p>
              <p className="text-xs text-muted-foreground">The world's largest esports tournament platform</p>
            </div>
            <ChevronRight className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
          </div>
        </a>
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between mb-6 px-1">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {isLoading ? (
            <><RefreshCw className="w-3.5 h-3.5 animate-spin" />Fetching from Start.gg…</>
          ) : hasReal ? (
            <>
              <span className="w-2 h-2 rounded-full bg-primary inline-block" />
              Live data · {totalCount} events · updated {timeAgo(data!.fetchedAt)}
              {data!.stale && <span className="text-yellow-400 ml-1">(refreshing…)</span>}
            </>
          ) : data?.source === "error" ? (
            <><AlertCircle className="w-3.5 h-3.5 text-red-400" /><span className="text-red-400">Start.gg unavailable — showing curated events</span></>
          ) : (
            <><AlertCircle className="w-3.5 h-3.5 text-yellow-400" /><span className="text-yellow-400">Connect STARTGG_API_KEY to show live data</span> · Showing curated events</>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setOnlineOnly(!onlineOnly)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${onlineOnly ? "bg-blue-500/20 border-blue-500/40 text-blue-400" : "bg-card/40 border-white/10 text-muted-foreground hover:text-white"}`}
            data-testid="filter-online-only"
          >
            <Wifi className="w-3 h-3" />Online Only
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-8">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search tournaments or games…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 text-sm bg-card border border-white/10 rounded-lg text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
          data-testid="input-event-search"
        />
      </div>

      {/* ── Real Start.gg Data ── */}
      {hasReal ? (
        <>
          {/* LIVE */}
          {live.length > 0 && (
            <section className="mb-10">
              <SectionHeader icon={Radio} label="Happening Now" count={live.length} color="text-red-400" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {live.map(ev => <LiveCard key={ev.id} ev={ev} />)}
              </div>
            </section>
          )}

          {/* UPCOMING */}
          {upcoming.length > 0 && (
            <section className="mb-10">
              <SectionHeader icon={Clock} label="Upcoming" count={upcoming.length} color="text-primary" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {upcoming.map(ev => <UpcomingCard key={ev.id} ev={ev} />)}
              </div>
            </section>
          )}

          {/* RECENT */}
          {recent.length > 0 && (
            <section className="mb-10">
              <SectionHeader icon={History} label="Recently Completed" count={recent.length} color="text-muted-foreground" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {recent.map(ev => <UpcomingCard key={ev.id} ev={ev} />)}
              </div>
            </section>
          )}

          {live.length === 0 && upcoming.length === 0 && recent.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Trophy className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-lg font-semibold text-white mb-1">No events match your filters</p>
              <p className="text-sm">Try removing filters or search terms</p>
            </div>
          )}
        </>
      ) : (
        /* ── Curated Fallback ── */
        <>
          {curated.filter(e => e.status === "upcoming").length > 0 && (
            <section className="mb-10">
              <SectionHeader icon={Clock} label="Upcoming" count={curated.filter(e => e.status === "upcoming").length} color="text-primary" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {curated.filter(e => e.status === "upcoming").map(ev => <CuratedCard key={ev.id} ev={ev} />)}
              </div>
            </section>
          )}
          {curated.filter(e => e.status === "recent").length > 0 && (
            <section className="mb-10">
              <SectionHeader icon={History} label="Recently Completed" count={curated.filter(e => e.status === "recent").length} color="text-muted-foreground" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {curated.filter(e => e.status === "recent").map(ev => <CuratedCard key={ev.id} ev={ev} />)}
              </div>
            </section>
          )}
        </>
      )}

      {/* CTA */}
      <div className="mt-4 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/30 rounded-xl p-8 text-center">
        <Gamepad2 className="w-10 h-10 text-primary mx-auto mb-4" />
        <h2 className="text-2xl font-black text-white mb-2">Find Your Next Tournament</h2>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          Browse thousands of events across every game and region on Start.gg — register, track brackets, and compete.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a href={STARTGG_BROWSE} target="_blank" rel="noopener noreferrer" data-testid="link-cta-browse">
            <Button size="lg" className="gap-2 gradient-btn px-8 font-bold">
              <Trophy className="w-5 h-5" />Browse Tournaments
              <ExternalLink className="w-4 h-4" />
            </Button>
          </a>
          <a href="https://www.start.gg/create-tournament" target="_blank" rel="noopener noreferrer" data-testid="link-cta-create">
            <Button size="lg" variant="outline" className="gap-2 px-8">
              <Gamepad2 className="w-5 h-5" />Host Your Own
              <ExternalLink className="w-4 h-4" />
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}
