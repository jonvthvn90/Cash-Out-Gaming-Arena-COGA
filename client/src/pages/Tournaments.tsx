import { useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Trophy, Clock, Users, ExternalLink, Zap, Star,
  Target, Gamepad2, Gift, ChevronRight, Flame
} from "lucide-react";

const REFERRAL_URL = "https://www.repeat.gg/i/JonBonHova";

interface RepeatTournament {
  id: number;
  name: string;
  game: string;
  gameImage: string;
  prizePool: string;
  entryFee: string;
  status: "live" | "upcoming" | "ending_soon";
  participants: number;
  maxParticipants: number;
  endsIn: string;
  startsIn?: string;
  platform: string[];
  scoring: string;
  sponsor?: string;
  featured?: boolean;
}

const TOURNAMENTS: RepeatTournament[] = [
  {
    id: 1,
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
];

const STATUS_CONFIG = {
  live: { label: "Live Now", color: "bg-green-500/20 text-green-400 border-green-500/30", dot: true },
  ending_soon: { label: "Ending Soon", color: "bg-red-500/20 text-red-400 border-red-500/30", dot: true },
  upcoming: { label: "Upcoming", color: "bg-blue-500/20 text-blue-400 border-blue-500/30", dot: false },
};

function TournamentCard({ t }: { t: RepeatTournament }) {
  const status = STATUS_CONFIG[t.status];
  const fillPct = Math.round((t.participants / t.maxParticipants) * 100);

  return (
    <Card className="bg-card/50 border-white/10 overflow-hidden group hover-elevate flex flex-col">
      <div className="relative h-36 overflow-hidden flex-shrink-0">
        <img
          src={t.gameImage}
          alt={t.game}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        <div className="absolute top-2 left-2 flex gap-1.5 flex-wrap">
          <Badge className={`${status.color} border text-xs`} data-testid={`badge-status-${t.id}`}>
            {status.dot && (
              <span className={`w-1.5 h-1.5 rounded-full mr-1 animate-pulse ${t.status === "live" ? "bg-green-400" : "bg-red-400"}`} />
            )}
            {status.label}
          </Badge>
          {t.featured && (
            <Badge className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs">
              <Star className="w-3 h-3 mr-1" />
              Featured
            </Badge>
          )}
        </div>
        {t.sponsor && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-black/60 text-white/70 border border-white/10 text-xs">
              {t.sponsor}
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
            <p className="text-xl font-black text-green-400">{t.entryFee}</p>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Users className="w-3 h-3" />{t.participants.toLocaleString()} joined</span>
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
          <span className="text-white/40">{t.platform.join(" · ")}</span>
        </div>

        <div className="bg-white/5 rounded-lg px-3 py-2 flex items-start gap-2">
          <Target className="w-3 h-3 text-secondary mt-0.5 flex-shrink-0" />
          <p className="text-xs text-muted-foreground">{t.scoring}</p>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <a
          href={REFERRAL_URL}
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
              <><Trophy className="w-4 h-4" /> Register Free</>
            )}
            <ExternalLink className="w-3 h-3 ml-auto opacity-60" />
          </Button>
        </a>
      </CardFooter>
    </Card>
  );
}

export default function Tournaments() {
  const [filter, setFilter] = useState<"all" | "live" | "upcoming">("all");

  const filtered = TOURNAMENTS.filter(t => {
    if (filter === "live") return t.status === "live" || t.status === "ending_soon";
    if (filter === "upcoming") return t.status === "upcoming";
    return true;
  });

  const liveCount = TOURNAMENTS.filter(t => t.status === "live" || t.status === "ending_soon").length;
  const upcomingCount = TOURNAMENTS.filter(t => t.status === "upcoming").length;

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
          Free-to-enter skill-based tournaments powered by Repeat.gg. Compete on your own schedule — no set match times.
        </p>

        <a
          href={REFERRAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="link-repeat-banner"
        >
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-purple-900/60 to-primary/20 border border-primary/40 rounded-xl hover:border-primary/70 transition-colors cursor-pointer group">
            <Gift className="w-5 h-5 text-primary" />
            <div className="text-left">
              <p className="text-white font-semibold text-sm">Powered by Repeat.gg</p>
              <p className="text-xs text-muted-foreground">Play free · Earn points · Win cash prizes</p>
            </div>
            <ChevronRight className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
          </div>
        </a>
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as any)}>
          <TabsList className="bg-card border border-white/10">
            <TabsTrigger value="all" data-testid="tab-all">
              All ({TOURNAMENTS.length})
            </TabsTrigger>
            <TabsTrigger value="live" data-testid="tab-live" className="data-[state=active]:text-green-400">
              <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse" />
              Live ({liveCount})
            </TabsTrigger>
            <TabsTrigger value="upcoming" data-testid="tab-upcoming">
              <Clock className="w-3 h-3 mr-1.5" />
              Upcoming ({upcomingCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <a
          href={REFERRAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="link-view-all-repeat"
        >
          <Button variant="outline" className="gap-2 border-primary/40 text-primary hover:bg-primary/10">
            View All on Repeat.gg
            <ExternalLink className="w-4 h-4" />
          </Button>
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filtered.map(t => (
          <TournamentCard key={t.id} t={t} />
        ))}
      </div>

      <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card/40 border border-white/10 rounded-xl p-6 space-y-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
            <Gift className="w-5 h-5 text-primary" />
          </div>
          <h3 className="text-white font-bold">Always Free to Enter</h3>
          <p className="text-sm text-muted-foreground">
            All tournaments on Repeat.gg are 100% free. No buy-ins, no risk. Just play your normal games and earn points.
          </p>
        </div>
        <div className="bg-card/40 border border-white/10 rounded-xl p-6 space-y-3">
          <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center">
            <Gamepad2 className="w-5 h-5 text-secondary" />
          </div>
          <h3 className="text-white font-bold">Play on Your Schedule</h3>
          <p className="text-sm text-muted-foreground">
            No set match times. Tournaments run for hours or days — play your games whenever you want within the window.
          </p>
        </div>
        <div className="bg-card/40 border border-white/10 rounded-xl p-6 space-y-3">
          <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
            <Trophy className="w-5 h-5 text-yellow-400" />
          </div>
          <h3 className="text-white font-bold">Skill-Based Prizes</h3>
          <p className="text-sm text-muted-foreground">
            Prizes are distributed based on in-game performance. The top performers on the leaderboard take the cash.
          </p>
        </div>
      </div>

      <div className="mt-8 bg-gradient-to-r from-purple-900/30 to-primary/10 border border-primary/30 rounded-xl p-8 text-center">
        <Trophy className="w-10 h-10 text-primary mx-auto mb-4" />
        <h2 className="text-2xl font-black text-white mb-2">Ready to Compete?</h2>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          Join thousands of players winning cash prizes every day on Repeat.gg — completely free.
        </p>
        <a
          href={REFERRAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="link-join-repeat-cta"
        >
          <Button size="lg" className="gap-2 text-base px-8">
            <Trophy className="w-5 h-5" />
            Join Repeat.gg Free
            <ExternalLink className="w-4 h-4" />
          </Button>
        </a>
      </div>
    </div>
  );
}
