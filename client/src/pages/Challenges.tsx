import { useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Swords, Target, Trophy, Clock, Users, ExternalLink,
  Zap, Shield, DollarSign, ChevronRight, TrendingUp,
  Star, Gamepad2
} from "lucide-react";
import { Link } from "wouter";

const REFERRAL_URL = "https://playerslounge.com/h2h?r=GGeezuz";

type MatchType = "h2h" | "solo";
type MatchStatus = "open" | "filling" | "locked";

interface PLMatch {
  id: number;
  type: MatchType;
  game: string;
  gameImage: string;
  title: string;
  wager: string;
  payout: string;
  status: MatchStatus;
  players: number;
  maxPlayers: number;
  platform: string[];
  mode: string;
  metric: string;
  featured?: boolean;
  eloRequired?: string;
}

const MATCHES: PLMatch[] = [
  {
    id: 1,
    type: "h2h",
    game: "Madden NFL",
    gameImage: "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=800&q=80",
    title: "Madden H2H — $10 Wager",
    wager: "$10",
    payout: "$18",
    status: "open",
    players: 0,
    maxPlayers: 2,
    platform: ["PlayStation", "Xbox"],
    mode: "Head-to-Head",
    metric: "Win the game",
    featured: true,
  },
  {
    id: 2,
    type: "h2h",
    game: "NBA 2K",
    gameImage: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80",
    title: "NBA 2K H2H — $5 Wager",
    wager: "$5",
    payout: "$9",
    status: "open",
    players: 1,
    maxPlayers: 2,
    platform: ["PlayStation", "Xbox"],
    mode: "Head-to-Head",
    metric: "Win the game",
  },
  {
    id: 3,
    type: "h2h",
    game: "EA FC",
    gameImage: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80",
    title: "EA FC H2H — $25 Wager",
    wager: "$25",
    payout: "$45",
    status: "filling",
    players: 1,
    maxPlayers: 2,
    platform: ["PlayStation", "Xbox", "PC"],
    mode: "Head-to-Head",
    metric: "Win the match",
    featured: true,
  },
  {
    id: 4,
    type: "h2h",
    game: "Call of Duty",
    gameImage: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80",
    title: "CoD Kills Race — $10 Wager",
    wager: "$10",
    payout: "$18",
    status: "open",
    players: 0,
    maxPlayers: 2,
    platform: ["PC", "PlayStation", "Xbox"],
    mode: "Kills Race",
    metric: "Most kills in 5 matches",
  },
  {
    id: 5,
    type: "h2h",
    game: "Warzone",
    gameImage: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80",
    title: "Warzone Placement — $20 Wager",
    wager: "$20",
    payout: "$36",
    status: "filling",
    players: 1,
    maxPlayers: 2,
    platform: ["PC", "PlayStation", "Xbox"],
    mode: "Placement Score",
    metric: "Best placement + kills (3 games)",
    featured: true,
  },
  {
    id: 6,
    type: "h2h",
    game: "Fortnite",
    gameImage: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=800&q=80",
    title: "Fortnite Elims Race — $5 Wager",
    wager: "$5",
    payout: "$9",
    status: "open",
    players: 0,
    maxPlayers: 2,
    platform: ["PC", "PlayStation", "Xbox", "Switch"],
    mode: "Elimination Race",
    metric: "Most elims in 3 games",
  },
  {
    id: 7,
    type: "solo",
    game: "Madden NFL",
    gameImage: "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=800&q=80",
    title: "Madden Solo Bet — Score 28+ pts",
    wager: "$5",
    payout: "$9.50",
    status: "open",
    players: 34,
    maxPlayers: 100,
    platform: ["PlayStation", "Xbox"],
    mode: "Solo Bet",
    metric: "Score 28+ points in a game",
  },
  {
    id: 8,
    type: "solo",
    game: "NBA 2K",
    gameImage: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80",
    title: "NBA 2K Solo — Win by 10+",
    wager: "$10",
    payout: "$19",
    status: "filling",
    players: 67,
    maxPlayers: 100,
    platform: ["PlayStation", "Xbox"],
    mode: "Solo Bet",
    metric: "Win by 10+ points",
    featured: true,
  },
  {
    id: 9,
    type: "solo",
    game: "EA FC",
    gameImage: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80",
    title: "EA FC Solo — Score 4+ Goals",
    wager: "$5",
    payout: "$9.50",
    status: "open",
    players: 21,
    maxPlayers: 100,
    platform: ["PlayStation", "Xbox", "PC"],
    mode: "Solo Bet",
    metric: "Score 4+ goals in one match",
  },
  {
    id: 10,
    type: "solo",
    game: "Call of Duty",
    gameImage: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80",
    title: "CoD Solo — 20+ Kills",
    wager: "$10",
    payout: "$19",
    status: "filling",
    players: 88,
    maxPlayers: 100,
    platform: ["PC", "PlayStation", "Xbox"],
    mode: "Solo Bet",
    metric: "Get 20+ kills in one match",
    featured: true,
  },
  {
    id: 11,
    type: "solo",
    game: "Fortnite",
    gameImage: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=800&q=80",
    title: "Fortnite Solo — Top 10 Finish",
    wager: "$5",
    payout: "$9.50",
    status: "open",
    players: 12,
    maxPlayers: 100,
    platform: ["PC", "PlayStation", "Xbox", "Switch"],
    mode: "Solo Bet",
    metric: "Finish top 10 in a solo match",
  },
  {
    id: 12,
    type: "h2h",
    game: "Rocket League",
    gameImage: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80",
    title: "Rocket League H2H — $15 Wager",
    wager: "$15",
    payout: "$27",
    status: "locked",
    players: 2,
    maxPlayers: 2,
    platform: ["PC", "PlayStation", "Xbox"],
    mode: "Head-to-Head",
    metric: "Best of 3 series",
    eloRequired: "Gold+",
  },
];

const STATUS_CONFIG: Record<MatchStatus, { label: string; color: string; dot?: boolean }> = {
  open: { label: "Open", color: "bg-green-500/20 text-green-400 border-green-500/30", dot: true },
  filling: { label: "Filling", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", dot: true },
  locked: { label: "In Progress", color: "bg-red-500/20 text-red-400 border-red-500/30" },
};

const TYPE_CONFIG: Record<MatchType, { label: string; icon: any; color: string }> = {
  h2h: { label: "H2H", icon: Swords, color: "bg-secondary/20 text-secondary border-secondary/30" },
  solo: { label: "Solo Bet", icon: Target, color: "bg-primary/20 text-primary border-primary/30" },
};

function MatchCard({ m }: { m: PLMatch }) {
  const status = STATUS_CONFIG[m.status];
  const typeInfo = TYPE_CONFIG[m.type];
  const TypeIcon = typeInfo.icon;
  const fillPct = Math.round((m.players / m.maxPlayers) * 100);
  const isH2H = m.type === "h2h";

  return (
    <Card className="bg-card/50 border-white/10 overflow-hidden group hover-elevate flex flex-col">
      <div className="relative h-32 overflow-hidden flex-shrink-0">
        <img
          src={m.gameImage}
          alt={m.game}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        <div className="absolute top-2 left-2 flex gap-1.5 flex-wrap">
          <Badge className={`${typeInfo.color} border text-xs`} data-testid={`badge-type-${m.id}`}>
            <TypeIcon className="w-3 h-3 mr-1" />
            {typeInfo.label}
          </Badge>
          <Badge className={`${status.color} border text-xs`} data-testid={`badge-status-${m.id}`}>
            {status.dot && (
              <span className={`w-1.5 h-1.5 rounded-full mr-1 animate-pulse ${m.status === "open" ? "bg-green-400" : "bg-yellow-400"}`} />
            )}
            {status.label}
          </Badge>
        </div>
        {m.featured && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs">
              <Star className="w-3 h-3 mr-1" />
              Hot
            </Badge>
          </div>
        )}
        <div className="absolute bottom-2 left-3 right-3">
          <p className="text-white/60 text-xs font-medium uppercase tracking-wider">{m.game}</p>
          <h3 className="text-white font-bold text-sm leading-tight truncate">{m.title}</h3>
        </div>
      </div>

      <CardContent className="p-4 flex-1 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Wager</p>
            <p className="text-xl font-black text-white" data-testid={`text-wager-${m.id}`}>{m.wager}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Win</p>
            <p className="text-xl font-black text-primary" data-testid={`text-payout-${m.id}`}>{m.payout}</p>
          </div>
        </div>

        {isH2H ? (
          <div className="flex items-center gap-2">
            <div className={`flex-1 h-10 rounded-lg border flex items-center justify-center text-sm font-bold ${m.players >= 1 ? "bg-primary/20 border-primary/40 text-primary" : "bg-white/5 border-white/10 text-muted-foreground"}`}>
              {m.players >= 1 ? "Player 1 ✓" : "Open"}
            </div>
            <Swords className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <div className={`flex-1 h-10 rounded-lg border flex items-center justify-center text-sm font-bold ${m.players >= 2 ? "bg-primary/20 border-primary/40 text-primary" : "bg-white/5 border-white/10 text-muted-foreground"}`}>
              {m.players >= 2 ? "Player 2 ✓" : "You?"}
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Users className="w-3 h-3" />{m.players} bettors</span>
              <span>{fillPct}% full</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-1.5">
              <div
                className="bg-primary h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(fillPct, 100)}%` }}
              />
            </div>
          </div>
        )}

        <div className="bg-white/5 rounded-lg px-3 py-2 flex items-start gap-2">
          <Target className="w-3 h-3 text-secondary mt-0.5 flex-shrink-0" />
          <p className="text-xs text-muted-foreground">{m.metric}</p>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{m.mode}</span>
          <span className="text-white/40">{m.platform.join(" · ")}</span>
        </div>

        {m.eloRequired && (
          <div className="flex items-center gap-1 text-xs text-yellow-400">
            <Shield className="w-3 h-3" />
            <span>Requires {m.eloRequired} rank</span>
          </div>
        )}
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <a
          href={REFERRAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full"
          data-testid={`link-enter-match-${m.id}`}
        >
          <Button
            className="w-full gap-2"
            disabled={m.status === "locked"}
            variant={m.status === "locked" ? "secondary" : "default"}
          >
            {m.status === "locked" ? (
              <><Clock className="w-4 h-4" /> In Progress</>
            ) : isH2H ? (
              <><Swords className="w-4 h-4" /> Challenge Now</>
            ) : (
              <><DollarSign className="w-4 h-4" /> Place Bet</>
            )}
            {m.status !== "locked" && <ExternalLink className="w-3 h-3 ml-auto opacity-60" />}
          </Button>
        </a>
      </CardFooter>
    </Card>
  );
}

export default function Challenges() {
  const [tab, setTab] = useState<"all" | "h2h" | "solo">("all");

  const filtered = MATCHES.filter(m => {
    if (tab === "h2h") return m.type === "h2h";
    if (tab === "solo") return m.type === "solo";
    return true;
  });

  const h2hCount = MATCHES.filter(m => m.type === "h2h").length;
  const soloCount = MATCHES.filter(m => m.type === "solo").length;
  const openCount = MATCHES.filter(m => m.status === "open").length;

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-3 bg-secondary/20 rounded-full mb-6 ring-1 ring-secondary/50">
          <Swords className="w-8 h-8 text-secondary" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-display font-black text-white mb-3 uppercase tracking-tight">
          H2H & Solo Bets
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
          Head-to-head wagers and solo prop bets across the most popular competitive games — powered by Players Lounge.
        </p>

        <a
          href={REFERRAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="link-players-lounge-banner"
        >
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-secondary/20 to-primary/10 border border-secondary/40 rounded-xl hover:border-secondary/70 transition-colors cursor-pointer group">
            <Swords className="w-5 h-5 text-secondary" />
            <div className="text-left">
              <p className="text-white font-semibold text-sm">Powered by Players Lounge</p>
              <p className="text-xs text-muted-foreground">ELO-matched wagers · Instant payouts · No rake on wins</p>
            </div>
            <ChevronRight className="w-4 h-4 text-secondary group-hover:translate-x-1 transition-transform" />
          </div>
        </a>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Open Now", value: openCount, icon: Zap, color: "text-green-400" },
          { label: "H2H Matches", value: h2hCount, icon: Swords, color: "text-secondary" },
          { label: "Solo Bets", value: soloCount, icon: Target, color: "text-primary" },
          { label: "Max Payout", value: "$45", icon: TrendingUp, color: "text-yellow-400" },
        ].map((stat) => (
          <div key={stat.label} className="bg-card/40 border border-white/10 rounded-xl p-4 text-center">
            <stat.icon className={`w-5 h-5 mx-auto mb-2 ${stat.color}`} />
            <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <Link href="/wager" data-testid="link-h2h-to-wager">
        <div className="group flex items-center gap-4 p-4 mb-6 bg-card/50 border border-accent/30 rounded-xl hover:border-accent/60 hover:bg-card/80 transition-all cursor-pointer">
          <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
            <DollarSign className="w-5 h-5 text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-bold text-sm">Want to bet on live 1v1 matches?</p>
            <p className="text-xs text-muted-foreground">Place wagers on community matches and tournament winners in the Wager Zone</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-xs text-accent font-semibold hidden sm:block">Wager Zone</span>
            <ChevronRight className="w-4 h-4 text-accent group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </Link>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
          <TabsList className="bg-card border border-white/10">
            <TabsTrigger value="all" data-testid="tab-all">
              All ({MATCHES.length})
            </TabsTrigger>
            <TabsTrigger value="h2h" data-testid="tab-h2h">
              <Swords className="w-3 h-3 mr-1.5" />
              H2H ({h2hCount})
            </TabsTrigger>
            <TabsTrigger value="solo" data-testid="tab-solo">
              <Target className="w-3 h-3 mr-1.5" />
              Solo Bets ({soloCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <a
          href={REFERRAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="link-view-all-pl"
        >
          <Button variant="outline" className="gap-2 border-secondary/40 text-secondary hover:bg-secondary/10">
            View All on Players Lounge
            <ExternalLink className="w-4 h-4" />
          </Button>
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filtered.map(m => (
          <MatchCard key={m.id} m={m} />
        ))}
      </div>

      <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card/40 border border-white/10 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center">
              <Swords className="w-5 h-5 text-secondary" />
            </div>
            <h3 className="text-white font-bold text-lg">How H2H Works</h3>
          </div>
          <div className="space-y-3">
            {[
              { n: "1", t: "Pick a match", d: "Choose a game and wager amount, then challenge an opponent." },
              { n: "2", t: "Get matched", d: "Players Lounge finds you an ELO-matched opponent automatically." },
              { n: "3", t: "Play & submit", d: "Play the game mode, submit your result — winner gets paid." },
            ].map(s => (
              <div key={s.n} className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-secondary/20 flex items-center justify-center text-secondary font-bold text-sm flex-shrink-0 mt-0.5">{s.n}</div>
                <div>
                  <p className="text-white font-semibold text-sm">{s.t}</p>
                  <p className="text-xs text-muted-foreground">{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card/40 border border-white/10 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Target className="w-5 h-5 text-primary" />
            </div>
            <h3 className="text-white font-bold text-lg">How Solo Bets Work</h3>
          </div>
          <div className="space-y-3">
            {[
              { n: "1", t: "Choose a prop bet", d: "Pick a challenge like 'Score 28+ pts' or 'Get 20+ kills'." },
              { n: "2", t: "Place your bet", d: "Wager an amount — if you hit the target, you double up." },
              { n: "3", t: "Play your game", d: "Complete the challenge in any match. No opponent needed." },
            ].map(s => (
              <div key={s.n} className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0 mt-0.5">{s.n}</div>
                <div>
                  <p className="text-white font-semibold text-sm">{s.t}</p>
                  <p className="text-xs text-muted-foreground">{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 bg-gradient-to-r from-secondary/10 to-primary/10 border border-secondary/30 rounded-xl p-8 text-center">
        <Swords className="w-10 h-10 text-secondary mx-auto mb-4" />
        <h2 className="text-2xl font-black text-white mb-2">Ready to Wager?</h2>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          ELO-matched opponents, instant payouts, and no rake on your winnings. Join Players Lounge free.
        </p>
        <a
          href={REFERRAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="link-join-pl-cta"
        >
          <Button size="lg" className="gap-2 text-base px-8 bg-secondary hover:bg-secondary/90 text-black font-bold">
            <Swords className="w-5 h-5" />
            Join Players Lounge Free
            <ExternalLink className="w-4 h-4" />
          </Button>
        </a>
      </div>
    </div>
  );
}
