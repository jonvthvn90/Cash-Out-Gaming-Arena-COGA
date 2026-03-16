import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ExternalLink, MapPin, Users, Calendar, Trophy,
  Wifi, Globe, ChevronRight, Star, Gamepad2, Search, Filter
} from "lucide-react";

const STARTGG_URL = "https://www.start.gg";
const STARTGG_BROWSE = "https://www.start.gg/tournaments";

// ── Curated fallback events ───────────────────────────────────────────────
interface EventItem {
  id: number;
  name: string;
  game: string;
  genre: string;
  image: string;
  startDate: string;
  endDate: string;
  isOnline: boolean;
  location: string;
  entrants: number;
  prize: string | null;
  featured: boolean;
  url: string;
  events: string[];
}

const CURATED_EVENTS: EventItem[] = [
  {
    id: 1, name: "Smash Summit 17", game: "Super Smash Bros. Ultimate", genre: "Fighting",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80",
    startDate: "2025-04-18", endDate: "2025-04-20", isOnline: false, location: "Los Angeles, CA",
    entrants: 64, prize: "$10,000", featured: true,
    url: "https://www.start.gg/tournament/smash-summit-17",
    events: ["Singles", "Doubles"],
  },
  {
    id: 2, name: "CEO 2025", game: "Street Fighter 6", genre: "Fighting",
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80",
    startDate: "2025-06-20", endDate: "2025-06-22", isOnline: false, location: "Orlando, FL",
    entrants: 512, prize: "$5,000", featured: true,
    url: "https://www.start.gg/tournament/ceo-2025",
    events: ["SF6 Pro", "SF6 Amateur", "Tekken 8", "MK1"],
  },
  {
    id: 3, name: "Weekly Bracket Series — Tekken 8", game: "Tekken 8", genre: "Fighting",
    image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80",
    startDate: "2025-04-09", endDate: "2025-04-09", isOnline: true, location: "Online (Global)",
    entrants: 128, prize: "$250", featured: false,
    url: "https://www.start.gg/tournament/weekly-bracket-tekken-8",
    events: ["Tekken 8 Open"],
  },
  {
    id: 4, name: "Evo Japan 2025", game: "Guilty Gear Strive", genre: "Fighting",
    image: "https://images.unsplash.com/photo-1552820728-8b83bb6b2b0c?auto=format&fit=crop&w=800&q=80",
    startDate: "2025-04-25", endDate: "2025-04-27", isOnline: false, location: "Tokyo, Japan",
    entrants: 2048, prize: "$25,000", featured: true,
    url: "https://www.start.gg/tournament/evo-japan-2025",
    events: ["GGST", "SF6", "Tekken 8", "DNF Duel"],
  },
  {
    id: 5, name: "Genesis 11", game: "Super Smash Bros. Ultimate", genre: "Fighting",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80",
    startDate: "2025-05-02", endDate: "2025-05-04", isOnline: false, location: "San Jose, CA",
    entrants: 1500, prize: "$20,000", featured: true,
    url: "https://www.start.gg/tournament/genesis-11",
    events: ["SSBU Singles", "SSBU Doubles", "Melee Singles"],
  },
  {
    id: 6, name: "Combo Breaker 2025", game: "Mortal Kombat 1", genre: "Fighting",
    image: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=800&q=80",
    startDate: "2025-05-23", endDate: "2025-05-25", isOnline: false, location: "Chicago, IL",
    entrants: 800, prize: "$8,000", featured: false,
    url: "https://www.start.gg/tournament/combo-breaker-2025",
    events: ["MK1 Pro", "SF6", "GGST", "UNI2"],
  },
  {
    id: 7, name: "Dragon Ball FighterZ World Tour Finals", game: "Dragon Ball FighterZ", genre: "Fighting",
    image: "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=800&q=80",
    startDate: "2025-04-12", endDate: "2025-04-13", isOnline: false, location: "Paris, France",
    entrants: 256, prize: "$30,000", featured: true,
    url: "https://www.start.gg/tournament/dbfz-world-tour-finals-2025",
    events: ["DBFZ Open"],
  },
  {
    id: 8, name: "Rocket League Open — Spring Series", game: "Rocket League", genre: "Esports",
    image: "https://cdn.akamai.steamstatic.com/steam/apps/252950/header.jpg",
    startDate: "2025-04-15", endDate: "2025-04-15", isOnline: true, location: "Online (NA)",
    entrants: 64, prize: "$500", featured: false,
    url: "https://www.start.gg/tournament/rl-spring-open-2025",
    events: ["3v3 Open", "2v2 Open"],
  },
  {
    id: 9, name: "Pound 2025", game: "Super Smash Bros. Melee", genre: "Fighting",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80",
    startDate: "2025-05-09", endDate: "2025-05-11", isOnline: false, location: "Washington, D.C.",
    entrants: 1200, prize: "$15,000", featured: false,
    url: "https://www.start.gg/tournament/pound-2025",
    events: ["Melee Singles", "Melee Doubles", "SSBU Singles"],
  },
  {
    id: 10, name: "Valorant Community Cup Spring", game: "Valorant", genre: "Esports",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80",
    startDate: "2025-04-19", endDate: "2025-04-19", isOnline: true, location: "Online (EU)",
    entrants: 32, prize: "$1,000", featured: false,
    url: "https://www.start.gg/tournament/valorant-community-cup-spring-2025",
    events: ["5v5 Open"],
  },
  {
    id: 11, name: "Under Night In-Birth II — Online Invitational", game: "Under Night In-Birth II", genre: "Fighting",
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80",
    startDate: "2025-04-26", endDate: "2025-04-26", isOnline: true, location: "Online (Global)",
    entrants: 96, prize: "$750", featured: false,
    url: "https://www.start.gg/tournament/uni2-online-invitational-2025",
    events: ["UNI2 Open"],
  },
  {
    id: 12, name: "EVO 2025 — Las Vegas", game: "Multiple Games", genre: "Fighting",
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80",
    startDate: "2025-08-01", endDate: "2025-08-03", isOnline: false, location: "Las Vegas, NV",
    entrants: 10000, prize: "$100,000+", featured: true,
    url: "https://www.start.gg/tournament/evo-2025",
    events: ["SF6", "Tekken 8", "GGST", "MK1", "DBFZ", "UNI2", "SSBU"],
  },
];

const GAME_FILTERS = [
  "All Games",
  "Super Smash Bros.",
  "Street Fighter 6",
  "Tekken 8",
  "Guilty Gear Strive",
  "Mortal Kombat 1",
  "Dragon Ball FighterZ",
  "Valorant",
  "Rocket League",
  "Other",
];

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function dateRange(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  if (s.toDateString() === e.toDateString()) return formatDate(start);
  if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
    return `${s.toLocaleDateString("en-US", { month: "short", day: "numeric" })}–${e.getDate()}, ${e.getFullYear()}`;
  }
  return `${formatDate(start)} – ${formatDate(end)}`;
}

function isUpcoming(dateStr: string) {
  return new Date(dateStr) > new Date();
}

function EventCard({ ev }: { ev: EventItem }) {
  const upcoming = isUpcoming(ev.startDate);
  return (
    <Card className="bg-card/50 border-white/10 overflow-hidden group hover-elevate flex flex-col" data-testid={`card-event-${ev.id}`}>
      <div className="relative h-36 overflow-hidden flex-shrink-0">
        <img src={ev.image} alt={ev.name} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        <div className="absolute top-2 left-2 flex gap-1.5 flex-wrap">
          <Badge className="bg-card/80 text-white/80 border-white/20 text-xs backdrop-blur-sm">{ev.genre}</Badge>
          {ev.isOnline ? (
            <Badge className="bg-blue-500/20 text-blue-400 border border-blue-500/30 text-xs">
              <Wifi className="w-3 h-3 mr-1" />Online
            </Badge>
          ) : (
            <Badge className="bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs">
              <MapPin className="w-3 h-3 mr-1" />LAN
            </Badge>
          )}
        </div>
        {ev.featured && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs">
              <Star className="w-3 h-3 mr-1" />Featured
            </Badge>
          </div>
        )}
        <div className="absolute bottom-2 left-3 right-3">
          <p className="text-white/60 text-xs uppercase tracking-wider truncate">{ev.game}</p>
          <h3 className="text-white font-bold text-sm leading-tight line-clamp-2">{ev.name}</h3>
        </div>
      </div>

      <CardContent className="p-3 flex-1 space-y-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Calendar className="w-3 h-3 flex-shrink-0" />
          <span>{dateRange(ev.startDate, ev.endDate)}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {ev.isOnline ? <Globe className="w-3 h-3 flex-shrink-0" /> : <MapPin className="w-3 h-3 flex-shrink-0" />}
          <span className="truncate">{ev.location}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Users className="w-3 h-3" />
            <span>{ev.entrants.toLocaleString()} entrants</span>
          </div>
          {ev.prize && (
            <div className="flex items-center gap-1 text-xs font-bold text-primary">
              <Trophy className="w-3 h-3" />
              {ev.prize}
            </div>
          )}
        </div>
        {ev.events.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {ev.events.slice(0, 3).map(e => (
              <span key={e} className="text-xs bg-white/5 border border-white/10 rounded px-1.5 py-0.5 text-white/60">{e}</span>
            ))}
            {ev.events.length > 3 && (
              <span className="text-xs bg-white/5 border border-white/10 rounded px-1.5 py-0.5 text-white/40">+{ev.events.length - 3}</span>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="p-3 pt-0">
        <a href={ev.url} target="_blank" rel="noopener noreferrer" className="w-full" data-testid={`link-event-${ev.id}`}>
          <Button className="w-full gap-2 h-8 text-sm" variant={upcoming ? "default" : "outline"}>
            {upcoming ? "Register Now" : "View Results"}
            <ExternalLink className="w-3 h-3 ml-auto opacity-60" />
          </Button>
        </a>
      </CardFooter>
    </Card>
  );
}

export default function Events() {
  const [gameFilter, setGameFilter] = useState("All Games");
  const [search, setSearch] = useState("");
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);

  const { data: apiData } = useQuery<{ events: any[]; source: string }>({
    queryKey: ["/api/events/startgg"],
  });

  const hasLiveData = apiData?.source === "startgg" && apiData.events.length > 0;

  const filtered = CURATED_EVENTS.filter(ev => {
    if (showOnlineOnly && !ev.isOnline) return false;
    if (search && !ev.name.toLowerCase().includes(search.toLowerCase()) && !ev.game.toLowerCase().includes(search.toLowerCase())) return false;
    if (gameFilter === "All Games") return true;
    if (gameFilter === "Super Smash Bros.") return ev.game.includes("Smash");
    if (gameFilter === "Other") return !["Street Fighter 6","Tekken 8","Guilty Gear Strive","Mortal Kombat 1","Dragon Ball FighterZ","Valorant","Rocket League"].some(g => ev.game.includes(g)) && !ev.game.includes("Smash");
    return ev.game.includes(gameFilter);
  });

  const featured = filtered.filter(ev => ev.featured);
  const rest = filtered.filter(ev => !ev.featured);
  const upcomingCount = CURATED_EVENTS.filter(ev => isUpcoming(ev.startDate)).length;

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
          Upcoming tournaments and events from across the competitive gaming world — powered by Start.gg.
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

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Upcoming Events", value: upcomingCount, color: "text-primary" },
          { label: "Featured", value: CURATED_EVENTS.filter(e => e.featured).length, color: "text-yellow-400" },
          { label: "Online Events", value: CURATED_EVENTS.filter(e => e.isOnline).length, color: "text-blue-400" },
          { label: "LAN Events", value: CURATED_EVENTS.filter(e => !e.isOnline).length, color: "text-orange-400" },
        ].map(s => (
          <div key={s.label} className="bg-card/40 border border-white/10 rounded-xl p-4 text-center">
            <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search events or games..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-card border border-white/10 rounded-lg text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
            data-testid="input-event-search"
          />
        </div>
        <button
          onClick={() => setShowOnlineOnly(!showOnlineOnly)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${showOnlineOnly ? "bg-blue-500/20 border-blue-500/40 text-blue-400" : "bg-card/40 border-white/10 text-muted-foreground hover:text-white"}`}
          data-testid="filter-online-only"
        >
          <Wifi className="w-4 h-4" />Online Only
        </button>
        <a href={STARTGG_BROWSE} target="_blank" rel="noopener noreferrer" data-testid="link-browse-startgg">
          <Button variant="outline" className="gap-2 border-primary/40 text-primary hover:bg-primary/10 w-full sm:w-auto">
            <Filter className="w-4 h-4" />Browse All on Start.gg
            <ExternalLink className="w-3 h-3" />
          </Button>
        </a>
      </div>

      {/* Game Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-8">
        {GAME_FILTERS.map(g => (
          <button
            key={g}
            onClick={() => setGameFilter(g)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${gameFilter === g ? "bg-primary/20 text-primary border-primary/40" : "bg-card/40 text-muted-foreground border-white/10 hover:border-white/30 hover:text-white"}`}
            data-testid={`filter-game-${g.toLowerCase().replace(/ /g, '-')}`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Featured Events */}
      {featured.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-5 h-5 text-yellow-400" />
            <h2 className="text-xl font-bold text-white">Featured Events</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {featured.map(ev => <EventCard key={ev.id} ev={ev} />)}
          </div>
        </div>
      )}

      {/* All / Rest Events */}
      {rest.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold text-white">
              {featured.length > 0 ? "More Events" : "All Events"}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {rest.map(ev => <EventCard key={ev.id} ev={ev} />)}
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="text-center py-20 text-muted-foreground">
          <Trophy className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="text-lg font-semibold text-white mb-1">No events found</p>
          <p className="text-sm mb-4">Try adjusting your filters or search term</p>
          <a href={STARTGG_BROWSE} target="_blank" rel="noopener noreferrer">
            <Button className="gap-2">Browse All on Start.gg <ExternalLink className="w-4 h-4" /></Button>
          </a>
        </div>
      )}

      {/* CTA */}
      <div className="mt-6 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/30 rounded-xl p-8 text-center">
        <Gamepad2 className="w-10 h-10 text-primary mx-auto mb-4" />
        <h2 className="text-2xl font-black text-white mb-2">Find Your Tournament on Start.gg</h2>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          Thousands of events across every game and region. Register, track brackets, and connect with the competitive community.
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
