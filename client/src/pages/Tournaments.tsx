import { useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Trophy, Clock, Users, ExternalLink, Zap, Star,
  Target, Gamepad2, Gift, ChevronRight, Flame, DollarSign, Swords
} from "lucide-react";
import { Link } from "wouter";

const REPEAT_URL = "https://www.repeat.gg/i/JonBonHova";
const GAMERSALOON_URL = "https://www.gamersaloon.com/refer/GGeezuz";

type TournamentSource = "repeat" | "gamersaloon";
type TournamentStatus = "live" | "upcoming" | "ending_soon";

interface Tournament {
  id: number;
  source: TournamentSource;
  name: string;
  game: string;
  gameImage: string;
  prizePool: string;
  entryFee: string;
  status: TournamentStatus;
  participants: number;
  maxParticipants: number;
  endsIn: string;
  startsIn?: string;
  platform: string[];
  scoring: string;
  sponsor?: string;
  featured?: boolean;
  format?: string;
}

const ALL_TOURNAMENTS: Tournament[] = [
  // ── Repeat.gg ──────────────────────────────────────────
  {
    id: 1,
    source: "repeat",
    name: "Fortnite Solo Kills Cup",
    game: "Fortnite",
    gameImage: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=800&q=80",
    prizePool: "$500",
    entryFee: "Free",
    status: "live",
    participants: 4821,
    maxParticipants: 10000,
    endsIn: "2h 14m",
    platform: ["PC", "PlayStation", "Xbox"],
    scoring: "Total kills in 3 matches",
    sponsor: "Monster Energy",
    featured: true,
  },
  {
    id: 2,
    source: "repeat",
    name: "Warzone Solos Point Race",
    game: "Warzone",
    gameImage: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80",
    prizePool: "$1,000",
    entryFee: "Free",
    status: "live",
    participants: 7203,
    maxParticipants: 15000,
    endsIn: "5h 40m",
    platform: ["PC", "PlayStation", "Xbox"],
    scoring: "Points per placement + kills",
    featured: true,
  },
  {
    id: 3,
    source: "repeat",
    name: "Rocket League 1v1 Ranked Push",
    game: "Rocket League",
    gameImage: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
    prizePool: "$250",
    entryFee: "Free",
    status: "live",
    participants: 1892,
    maxParticipants: 5000,
    endsIn: "3h 55m",
    platform: ["PC", "PlayStation", "Xbox", "Switch"],
    scoring: "MMR gained in ranked",
  },
  {
    id: 4,
    source: "repeat",
    name: "Valorant Ranked Elo Climb",
    game: "Valorant",
    gameImage: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80",
    prizePool: "$750",
    entryFee: "Free",
    status: "live",
    participants: 3410,
    maxParticipants: 8000,
    endsIn: "6h 20m",
    platform: ["PC"],
    scoring: "RR gained in competitive",
    sponsor: "Logitech G",
  },
  {
    id: 5,
    source: "repeat",
    name: "Apex Legends Damage Marathon",
    game: "Apex Legends",
    gameImage: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=800&q=80",
    prizePool: "$500",
    entryFee: "Free",
    status: "ending_soon",
    participants: 9872,
    maxParticipants: 10000,
    endsIn: "28m",
    platform: ["PC", "PlayStation", "Xbox"],
    scoring: "Total damage dealt",
    featured: true,
  },
  {
    id: 6,
    source: "repeat",
    name: "PUBG Survival Challenge",
    game: "PUBG",
    gameImage: "https://images.unsplash.com/photo-1547394765-185e1e68f34e?auto=format&fit=crop&w=800&q=80",
    prizePool: "$300",
    entryFee: "Free",
    status: "upcoming",
    participants: 512,
    maxParticipants: 5000,
    endsIn: "24h",
    startsIn: "45m",
    platform: ["PC", "PlayStation", "Xbox"],
    scoring: "Survival time + kills",
  },
  {
    id: 7,
    source: "repeat",
    name: "Brawl Stars Trophy Rush",
    game: "Brawl Stars",
    gameImage: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80",
    prizePool: "$200",
    entryFee: "Free",
    status: "upcoming",
    participants: 890,
    maxParticipants: 20000,
    endsIn: "12h",
    startsIn: "2h",
    platform: ["Mobile"],
    scoring: "Trophies gained",
    sponsor: "Supercell",
  },
  {
    id: 8,
    source: "repeat",
    name: "Call of Duty Kills Blitz",
    game: "Call of Duty",
    gameImage: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80",
    prizePool: "$1,500",
    entryFee: "Free",
    status: "upcoming",
    participants: 2100,
    maxParticipants: 10000,
    endsIn: "8h",
    startsIn: "1h 30m",
    platform: ["PC", "PlayStation", "Xbox"],
    scoring: "Total kills (MP only)",
    sponsor: "Activision",
    featured: true,
  },
  {
    id: 9,
    source: "repeat",
    name: "League of Legends LP Race",
    game: "League of Legends",
    gameImage: "https://images.unsplash.com/photo-1542751110-97427bbecf20?auto=format&fit=crop&w=800&q=80",
    prizePool: "$500",
    entryFee: "Free",
    status: "upcoming",
    participants: 3340,
    maxParticipants: 15000,
    endsIn: "36h",
    startsIn: "4h",
    platform: ["PC"],
    scoring: "LP gained in ranked",
  },

  // ── GamerSaloon ────────────────────────────────────────
  {
    id: 101,
    source: "gamersaloon",
    name: "Madden NFL 8-Man Bracket",
    game: "Madden NFL",
    gameImage: "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=800&q=80",
    prizePool: "$72",
    entryFee: "$10",
    status: "live",
    participants: 6,
    maxParticipants: 8,
    endsIn: "1h 30m",
    platform: ["PlayStation", "Xbox"],
    scoring: "Single-elimination bracket",
    format: "8-Man Bracket",
    featured: true,
  },
  {
    id: 102,
    source: "gamersaloon",
    name: "NBA 2K 16-Man Open",
    game: "NBA 2K",
    gameImage: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80",
    prizePool: "$240",
    entryFee: "$15",
    status: "live",
    participants: 12,
    maxParticipants: 16,
    endsIn: "2h 45m",
    platform: ["PlayStation", "Xbox"],
    scoring: "Single-elimination bracket",
    format: "16-Man Bracket",
    featured: true,
  },
  {
    id: 103,
    source: "gamersaloon",
    name: "EA FC 8-Man Cup",
    game: "EA FC",
    gameImage: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80",
    prizePool: "$108",
    entryFee: "$15",
    status: "live",
    participants: 5,
    maxParticipants: 8,
    endsIn: "55m",
    platform: ["PlayStation", "Xbox", "PC"],
    scoring: "Single-elimination bracket",
    format: "8-Man Bracket",
  },
  {
    id: 104,
    source: "gamersaloon",
    name: "Fortnite Solos 8-Man",
    game: "Fortnite",
    gameImage: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=800&q=80",
    prizePool: "$54",
    entryFee: "$7.50",
    status: "upcoming",
    participants: 3,
    maxParticipants: 8,
    endsIn: "3h",
    startsIn: "30m",
    platform: ["PC", "PlayStation", "Xbox"],
    scoring: "Single-elimination by kills",
    format: "8-Man Bracket",
  },
  {
    id: 105,
    source: "gamersaloon",
    name: "Call of Duty 16-Man Open",
    game: "Call of Duty",
    gameImage: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80",
    prizePool: "$360",
    entryFee: "$25",
    status: "upcoming",
    participants: 8,
    maxParticipants: 16,
    endsIn: "5h",
    startsIn: "1h",
    platform: ["PC", "PlayStation", "Xbox"],
    scoring: "Single-elimination bracket",
    format: "16-Man Bracket",
    featured: true,
  },
  {
    id: 106,
    source: "gamersaloon",
    name: "MLB The Show 8-Man Bracket",
    game: "MLB The Show",
    gameImage: "https://images.unsplash.com/photo-1566577134770-3d85bb3a9cc4?auto=format&fit=crop&w=800&q=80",
    prizePool: "$72",
    entryFee: "$10",
    status: "upcoming",
    participants: 2,
    maxParticipants: 8,
    endsIn: "8h",
    startsIn: "2h",
    platform: ["PlayStation"],
    scoring: "Single-elimination bracket",
    format: "8-Man Bracket",
  },
  {
    id: 107,
    source: "gamersaloon",
    name: "Madden 32-Man Championship",
    game: "Madden NFL",
    gameImage: "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=800&q=80",
    prizePool: "$1,152",
    entryFee: "$40",
    status: "upcoming",
    participants: 14,
    maxParticipants: 32,
    endsIn: "12h",
    startsIn: "3h",
    platform: ["PlayStation", "Xbox"],
    scoring: "Single-elimination bracket",
    format: "32-Man Bracket",
    featured: true,
  },
  {
    id: 108,
    source: "gamersaloon",
    name: "NBA 2K 8-Man Blitz",
    game: "NBA 2K",
    gameImage: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80",
    prizePool: "$54",
    entryFee: "$7.50",
    status: "ending_soon",
    participants: 8,
    maxParticipants: 8,
    endsIn: "12m",
    platform: ["PlayStation", "Xbox"],
    scoring: "Single-elimination bracket",
    format: "8-Man Bracket",
  },
];

const SOURCE_CONFIG: Record<TournamentSource, { label: string; color: string; entryColor: string; referralUrl: string; tagline: string }> = {
  repeat: {
    label: "Repeat.gg",
    color: "bg-primary/20 text-primary border-primary/30",
    entryColor: "text-green-400",
    referralUrl: REPEAT_URL,
    tagline: "Free-to-enter · Performance-based scoring",
  },
  gamersaloon: {
    label: "GamerSaloon",
    color: "bg-orange-500/20 text-orange-400 border-orange-500/30",
    entryColor: "text-orange-400",
    referralUrl: GAMERSALOON_URL,
    tagline: "Bracket tournaments · $120M+ paid out",
  },
};

const STATUS_CONFIG = {
  live: { label: "Live Now", color: "bg-green-500/20 text-green-400 border-green-500/30", dot: true, dotColor: "bg-green-400" },
  ending_soon: { label: "Ending Soon", color: "bg-red-500/20 text-red-400 border-red-500/30", dot: true, dotColor: "bg-red-400" },
  upcoming: { label: "Upcoming", color: "bg-blue-500/20 text-blue-400 border-blue-500/30", dot: false, dotColor: "" },
};

function TournamentCard({ t }: { t: Tournament }) {
  const status = STATUS_CONFIG[t.status];
  const src = SOURCE_CONFIG[t.source];
  const fillPct = Math.round((t.participants / t.maxParticipants) * 100);

  return (
    <Card className="bg-card/50 border-white/10 overflow-hidden group hover-elevate flex flex-col">
      <div className="relative h-32 overflow-hidden flex-shrink-0">
        <img
          src={t.gameImage}
          alt={t.game}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        <div className="absolute top-2 left-2 flex gap-1.5 flex-wrap">
          <Badge className={`${src.color} border text-xs`} data-testid={`badge-source-${t.id}`}>
            {src.label}
          </Badge>
          <Badge className={`${status.color} border text-xs`} data-testid={`badge-status-${t.id}`}>
            {status.dot && <span className={`w-1.5 h-1.5 rounded-full mr-1 animate-pulse ${status.dotColor}`} />}
            {status.label}
          </Badge>
        </div>
        {t.featured && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs">
              <Star className="w-3 h-3 mr-1" />
              Hot
            </Badge>
          </div>
        )}
        <div className="absolute bottom-2 left-3 right-3">
          <p className="text-white/60 text-xs font-medium uppercase tracking-wider">{t.game}</p>
          <h3 className="text-white font-bold text-sm leading-tight truncate">{t.name}</h3>
        </div>
      </div>

      <CardContent className="p-4 flex-1 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Prize Pool</p>
            <p className="text-xl font-black text-primary" data-testid={`text-prize-${t.id}`}>{t.prizePool}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Entry</p>
            <p className={`text-xl font-black ${src.entryColor}`}>{t.entryFee}</p>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              {t.participants.toLocaleString()}/{t.maxParticipants.toLocaleString()}
            </span>
            <span>{fillPct}% full</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1.5">
            <div
              className="bg-primary h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(fillPct, 100)}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {t.status === "upcoming" ? (
              <span>Starts in <span className="text-white font-medium">{t.startsIn}</span></span>
            ) : (
              <span>Ends in <span className={`font-medium ${t.status === "ending_soon" ? "text-red-400" : "text-white"}`}>{t.endsIn}</span></span>
            )}
          </div>
          <span className="text-white/40">{t.platform[0]}{t.platform.length > 1 ? ` +${t.platform.length - 1}` : ""}</span>
        </div>

        <div className="bg-white/5 rounded-lg px-3 py-2 flex items-start gap-2">
          <Target className="w-3 h-3 text-secondary mt-0.5 flex-shrink-0" />
          <p className="text-xs text-muted-foreground">{t.format ? `${t.format} · ` : ""}{t.scoring}</p>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <a
          href={src.referralUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full"
          data-testid={`link-enter-tournament-${t.id}`}
        >
          <Button className="w-full gap-2" variant={t.status === "ending_soon" ? "destructive" : "default"}>
            {t.status === "ending_soon" ? (
              <><Flame className="w-4 h-4" /> Enter Before It Ends</>
            ) : t.status === "live" ? (
              <><Zap className="w-4 h-4" /> Enter Now</>
            ) : (
              <><Trophy className="w-4 h-4" /> Register</>
            )}
            <ExternalLink className="w-3 h-3 ml-auto opacity-60" />
          </Button>
        </a>
      </CardFooter>
    </Card>
  );
}

type FilterSource = "all" | "repeat" | "gamersaloon";
type FilterStatus = "all" | "live" | "upcoming";

export default function Tournaments() {
  const [sourceFilter, setSourceFilter] = useState<FilterSource>("all");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");

  const filtered = ALL_TOURNAMENTS.filter(t => {
    const matchesSource = sourceFilter === "all" || t.source === sourceFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "live" && (t.status === "live" || t.status === "ending_soon")) ||
      (statusFilter === "upcoming" && t.status === "upcoming");
    return matchesSource && matchesStatus;
  });

  const liveCount = ALL_TOURNAMENTS.filter(t => t.status === "live" || t.status === "ending_soon").length;
  const upcomingCount = ALL_TOURNAMENTS.filter(t => t.status === "upcoming").length;
  const repeatCount = ALL_TOURNAMENTS.filter(t => t.source === "repeat").length;
  const gsCount = ALL_TOURNAMENTS.filter(t => t.source === "gamersaloon").length;

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-3 bg-secondary/20 rounded-full mb-6 ring-1 ring-secondary/50">
          <Trophy className="w-8 h-8 text-secondary" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-display font-black text-white mb-3 uppercase tracking-tight">
          Tournaments
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
          Free-to-enter Repeat.gg events and paid bracket tournaments on GamerSaloon — all in one place.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a href={REPEAT_URL} target="_blank" rel="noopener noreferrer" data-testid="link-repeat-banner">
            <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-gradient-to-r from-purple-900/60 to-primary/20 border border-primary/40 rounded-xl hover:border-primary/70 transition-colors cursor-pointer group">
              <Gift className="w-4 h-4 text-primary" />
              <div className="text-left">
                <p className="text-white font-semibold text-sm">Repeat.gg</p>
                <p className="text-xs text-muted-foreground">Free · Performance-based</p>
              </div>
              <ChevronRight className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
            </div>
          </a>
          <a href={GAMERSALOON_URL} target="_blank" rel="noopener noreferrer" data-testid="link-gamersaloon-banner">
            <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-gradient-to-r from-orange-900/40 to-orange-500/10 border border-orange-500/40 rounded-xl hover:border-orange-500/70 transition-colors cursor-pointer group">
              <DollarSign className="w-4 h-4 text-orange-400" />
              <div className="text-left">
                <p className="text-white font-semibold text-sm">GamerSaloon</p>
                <p className="text-xs text-muted-foreground">Bracket · $120M+ paid</p>
              </div>
              <ChevronRight className="w-4 h-4 text-orange-400 group-hover:translate-x-1 transition-transform" />
            </div>
          </a>
        </div>
      </div>

      <Link href="/wager" data-testid="link-tournaments-to-wager">
        <div className="group flex items-center gap-4 p-4 mb-6 bg-card/50 border border-accent/30 rounded-xl hover:border-accent/60 hover:bg-card/80 transition-all cursor-pointer">
          <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
            <DollarSign className="w-5 h-5 text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-bold text-sm">Want to bet on match outcomes?</p>
            <p className="text-xs text-muted-foreground">Place wagers on live 1v1 matches and tournament winners in the Wager Zone</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-xs text-accent font-semibold hidden sm:block">Wager Zone</span>
            <ChevronRight className="w-4 h-4 text-accent group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </Link>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-3">
          <Tabs value={sourceFilter} onValueChange={(v) => setSourceFilter(v as FilterSource)}>
            <TabsList className="bg-card border border-white/10">
              <TabsTrigger value="all" data-testid="tab-all">All ({ALL_TOURNAMENTS.length})</TabsTrigger>
              <TabsTrigger value="repeat" data-testid="tab-repeat">Repeat.gg ({repeatCount})</TabsTrigger>
              <TabsTrigger value="gamersaloon" data-testid="tab-gamersaloon">GamerSaloon ({gsCount})</TabsTrigger>
            </TabsList>
          </Tabs>

          <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as FilterStatus)}>
            <TabsList className="bg-card border border-white/10">
              <TabsTrigger value="all" data-testid="tab-status-all">All</TabsTrigger>
              <TabsTrigger value="live" data-testid="tab-status-live">
                <span className="w-2 h-2 bg-green-400 rounded-full mr-1.5 animate-pulse" />
                Live ({liveCount})
              </TabsTrigger>
              <TabsTrigger value="upcoming" data-testid="tab-status-upcoming">
                <Clock className="w-3 h-3 mr-1.5" />
                Upcoming ({upcomingCount})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map(t => (
            <TournamentCard key={t.id} t={t} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card/30 rounded-2xl border border-dashed border-white/10">
          <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
          <p className="text-muted-foreground">No tournaments match your filters.</p>
        </div>
      )}

      <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card/40 border border-primary/20 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Gift className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-white font-bold">Repeat.gg Tournaments</h3>
              <p className="text-xs text-muted-foreground">Free-to-enter · Skill-based prizes</p>
            </div>
          </div>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Play your normal games within a time window — no set match times</p>
            <p>• Leaderboard prizes distributed by in-game performance</p>
            <p>• 100% free to enter, sponsored prize pools</p>
          </div>
          <a href={REPEAT_URL} target="_blank" rel="noopener noreferrer" data-testid="link-repeat-cta">
            <Button variant="outline" className="w-full gap-2 border-primary/40 text-primary hover:bg-primary/10 mt-2">
              Browse Repeat.gg Tournaments <ExternalLink className="w-4 h-4" />
            </Button>
          </a>
        </div>

        <div className="bg-card/40 border border-orange-500/20 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-orange-400" />
            </div>
            <div>
              <h3 className="text-white font-bold">GamerSaloon Tournaments</h3>
              <p className="text-xs text-muted-foreground">Bracket format · $120M+ paid to players</p>
            </div>
          </div>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>• Single-elimination brackets (8, 16, 32-player)</p>
            <p>• Buy-in entry fees with winner-take-most payouts</p>
            <p>• Supports Madden, NBA 2K, EA FC, CoD, Fortnite & more</p>
          </div>
          <a href={GAMERSALOON_URL} target="_blank" rel="noopener noreferrer" data-testid="link-gamersaloon-cta">
            <Button variant="outline" className="w-full gap-2 border-orange-500/40 text-orange-400 hover:bg-orange-500/10 mt-2">
              Browse GamerSaloon Tournaments <ExternalLink className="w-4 h-4" />
            </Button>
          </a>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: Gift, color: "text-primary bg-primary/20", title: "Always Free", desc: "Repeat.gg tournaments are 100% free — no risk, just play." },
          { icon: Gamepad2, color: "text-secondary bg-secondary/20", title: "Your Schedule", desc: "No set match times on Repeat.gg. GamerSaloon brackets run on-demand." },
          { icon: Trophy, color: "text-yellow-400 bg-yellow-500/20", title: "Win Real Cash", desc: "Both platforms pay out real money — skill determines your cut." },
        ].map(f => (
          <div key={f.title} className="bg-card/40 border border-white/10 rounded-xl p-5 flex gap-4">
            <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center ${f.color}`}>
              <f.icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-white font-bold text-sm">{f.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
