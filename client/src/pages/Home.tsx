import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Link } from "wouter";
import {
  Gamepad2, Trophy, Zap, ChevronRight, ExternalLink,
  Clock, Users, Star, Flame, Swords, Target, DollarSign, Gift
} from "lucide-react";
import { motion } from "framer-motion";

const REPEAT_URL = "https://www.repeat.gg/i/JonBonHova";
const GAMERSALOON_URL = "https://www.gamersaloon.com/refer/GGeezuz";
const PL_URL = "https://playerslounge.com/h2h?r=GGeezuz";

const LIVE_TOURNAMENTS = [
  {
    id: 1,
    source: "repeat" as const,
    game: "Fortnite",
    name: "Fortnite Solo Kills Cup",
    gameImage: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=800&q=80",
    prizePool: "$500",
    entryFee: "Free",
    participants: 4821,
    maxParticipants: 10000,
    endsIn: "2h 14m",
    status: "live" as const,
    featured: true,
    url: REPEAT_URL,
  },
  {
    id: 2,
    source: "repeat" as const,
    game: "Warzone",
    name: "Warzone Solos Point Race",
    gameImage: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80",
    prizePool: "$1,000",
    entryFee: "Free",
    participants: 7203,
    maxParticipants: 15000,
    endsIn: "5h 40m",
    status: "live" as const,
    featured: true,
    url: REPEAT_URL,
  },
  {
    id: 101,
    source: "gamersaloon" as const,
    game: "Madden NFL",
    name: "Madden 8-Man Bracket",
    gameImage: "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=800&q=80",
    prizePool: "$72",
    entryFee: "$10",
    participants: 6,
    maxParticipants: 8,
    endsIn: "1h 30m",
    status: "live" as const,
    featured: true,
    url: GAMERSALOON_URL,
  },
  {
    id: 5,
    source: "repeat" as const,
    game: "Apex Legends",
    name: "Apex Legends Damage Marathon",
    gameImage: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=800&q=80",
    prizePool: "$500",
    entryFee: "Free",
    participants: 9872,
    maxParticipants: 10000,
    endsIn: "28m",
    status: "ending_soon" as const,
    featured: false,
    url: REPEAT_URL,
  },
];

const OPEN_MATCHES = [
  {
    id: 1,
    type: "h2h" as const,
    game: "Madden NFL",
    gameImage: "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=800&q=80",
    title: "Madden H2H — $10 Wager",
    wager: "$10",
    payout: "$18",
    mode: "Head-to-Head",
    players: 0,
    maxPlayers: 2,
    platform: ["PlayStation", "Xbox"],
    featured: true,
  },
  {
    id: 3,
    type: "h2h" as const,
    game: "EA FC",
    gameImage: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80",
    title: "EA FC H2H — $25 Wager",
    wager: "$25",
    payout: "$45",
    mode: "Head-to-Head",
    players: 1,
    maxPlayers: 2,
    platform: ["PlayStation", "Xbox", "PC"],
    featured: true,
  },
  {
    id: 8,
    type: "solo" as const,
    game: "NBA 2K",
    gameImage: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80",
    title: "NBA 2K Solo — Win by 10+",
    wager: "$10",
    payout: "$19",
    mode: "Solo Bet",
    players: 67,
    maxPlayers: 100,
    platform: ["PlayStation", "Xbox"],
    featured: true,
  },
  {
    id: 10,
    type: "solo" as const,
    game: "Call of Duty",
    gameImage: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80",
    title: "CoD Solo — 20+ Kills",
    wager: "$10",
    payout: "$19",
    mode: "Solo Bet",
    players: 88,
    maxPlayers: 100,
    platform: ["PC", "PlayStation", "Xbox"],
    featured: false,
  },
];

const SOURCE_BADGE: Record<string, { label: string; color: string }> = {
  repeat: { label: "Repeat.gg", color: "bg-primary/20 text-primary border-primary/30" },
  gamersaloon: { label: "GamerSaloon", color: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
};

function TournamentCard({ t }: { t: typeof LIVE_TOURNAMENTS[0] }) {
  const src = SOURCE_BADGE[t.source];
  const fillPct = Math.round((t.participants / t.maxParticipants) * 100);
  const isEndingSoon = t.status === "ending_soon";

  return (
    <Card className="bg-card/50 border-white/10 overflow-hidden group hover-elevate flex flex-col">
      <div className="relative h-28 overflow-hidden flex-shrink-0">
        <img src={t.gameImage} alt={t.game} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        <div className="absolute top-2 left-2 flex gap-1.5">
          <Badge className={`${src.color} border text-xs`}>{src.label}</Badge>
          {isEndingSoon ? (
            <Badge className="bg-red-500/20 text-red-400 border border-red-500/30 text-xs">
              <span className="w-1.5 h-1.5 bg-red-400 rounded-full mr-1 animate-pulse" />Ending Soon
            </Badge>
          ) : (
            <Badge className="bg-green-500/20 text-green-400 border border-green-500/30 text-xs">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full mr-1 animate-pulse" />Live
            </Badge>
          )}
        </div>
        {t.featured && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs">
              <Star className="w-3 h-3 mr-1" />Hot
            </Badge>
          </div>
        )}
        <div className="absolute bottom-2 left-3 right-3">
          <p className="text-white/60 text-xs uppercase tracking-wider">{t.game}</p>
          <h3 className="text-white font-bold text-sm truncate">{t.name}</h3>
        </div>
      </div>
      <CardContent className="p-3 flex-1 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Prize Pool</p>
            <p className="text-lg font-black text-primary">{t.prizePool}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Entry</p>
            <p className={`text-lg font-black ${t.entryFee === "Free" ? "text-green-400" : "text-orange-400"}`}>{t.entryFee}</p>
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><Users className="w-3 h-3" />{t.participants.toLocaleString()}</span>
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{t.endsIn}</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1">
            <div className="bg-primary h-1 rounded-full" style={{ width: `${Math.min(fillPct, 100)}%` }} />
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-3 pt-0">
        <a href={t.url} target="_blank" rel="noopener noreferrer" className="w-full" data-testid={`link-home-tournament-${t.id}`}>
          <Button className="w-full gap-2 h-8 text-sm" variant={isEndingSoon ? "destructive" : "default"}>
            {isEndingSoon ? <><Flame className="w-3 h-3" />Enter Now</> : <><Zap className="w-3 h-3" />Enter Free</>}
            <ExternalLink className="w-3 h-3 ml-auto opacity-60" />
          </Button>
        </a>
      </CardFooter>
    </Card>
  );
}

function MatchCard({ m }: { m: typeof OPEN_MATCHES[0] }) {
  const isH2H = m.type === "h2h";
  return (
    <Card className="bg-card/50 border-white/10 overflow-hidden group hover-elevate flex flex-col">
      <div className="relative h-28 overflow-hidden flex-shrink-0">
        <img src={m.gameImage} alt={m.game} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        <div className="absolute top-2 left-2 flex gap-1.5">
          <Badge className={`border text-xs ${isH2H ? "bg-secondary/20 text-secondary border-secondary/30" : "bg-primary/20 text-primary border-primary/30"}`}>
            {isH2H ? <><Swords className="w-3 h-3 mr-1" />H2H</> : <><Target className="w-3 h-3 mr-1" />Solo Bet</>}
          </Badge>
          <Badge className="bg-green-500/20 text-green-400 border border-green-500/30 text-xs">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full mr-1 animate-pulse" />Open
          </Badge>
        </div>
        <div className="absolute bottom-2 left-3 right-3">
          <p className="text-white/60 text-xs uppercase tracking-wider">{m.game}</p>
          <h3 className="text-white font-bold text-sm truncate">{m.title}</h3>
        </div>
      </div>
      <CardContent className="p-3 flex-1 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Wager</p>
            <p className="text-lg font-black text-white">{m.wager}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Win</p>
            <p className="text-lg font-black text-primary">{m.payout}</p>
          </div>
        </div>
        {isH2H ? (
          <div className="flex items-center gap-2">
            <div className={`flex-1 h-7 rounded-md border flex items-center justify-center text-xs font-bold ${m.players >= 1 ? "bg-primary/20 border-primary/40 text-primary" : "bg-white/5 border-white/10 text-muted-foreground"}`}>
              {m.players >= 1 ? "Joined ✓" : "Open"}
            </div>
            <Swords className="w-3 h-3 text-muted-foreground" />
            <div className="flex-1 h-7 rounded-md border border-white/10 bg-white/5 flex items-center justify-center text-xs font-bold text-muted-foreground">
              You?
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{m.players} bettors</span>
              <span>{Math.round((m.players / m.maxPlayers) * 100)}% full</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-1">
              <div className="bg-primary h-1 rounded-full" style={{ width: `${Math.round((m.players / m.maxPlayers) * 100)}%` }} />
            </div>
          </div>
        )}
        <p className="text-xs text-muted-foreground">{m.mode} · {m.platform[0]}{m.platform.length > 1 ? ` +${m.platform.length - 1}` : ""}</p>
      </CardContent>
      <CardFooter className="p-3 pt-0">
        <a href={PL_URL} target="_blank" rel="noopener noreferrer" className="w-full" data-testid={`link-home-match-${m.id}`}>
          <Button className={`w-full gap-2 h-8 text-sm ${isH2H ? "bg-secondary hover:bg-secondary/90 text-black font-bold" : ""}`}>
            {isH2H ? <><Swords className="w-3 h-3" />Challenge</> : <><DollarSign className="w-3 h-3" />Place Bet</>}
            <ExternalLink className="w-3 h-3 ml-auto opacity-60" />
          </Button>
        </a>
      </CardFooter>
    </Card>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-4"
          >
            Play for <span className="gradient-text">Real Cash</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8"
          >
            Free tournaments, head-to-head wagers, and solo bets across the biggest competitive games.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
          >
            <Link href="/tournaments">
              <Button size="lg" className="gradient-btn px-8 h-12 text-base w-full sm:w-auto" data-testid="button-view-tournaments">
                <Trophy className="w-5 h-5 mr-2" />Tournaments
              </Button>
            </Link>
            <Link href="/challenges">
              <Button size="lg" variant="outline" className="h-12 text-base w-full sm:w-auto border-secondary/60 text-secondary hover:bg-secondary/10" data-testid="button-view-h2h">
                <Swords className="w-5 h-5 mr-2" />H2H & Bets
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-3 gap-4 max-w-lg mx-auto"
          >
            <div className="text-center p-4 surface-card" data-testid="stat-tournaments">
              <div className="text-2xl font-bold text-white">17+</div>
              <div className="text-xs text-muted-foreground">Live Now</div>
            </div>
            <div className="text-center p-4 surface-card" data-testid="stat-players">
              <div className="text-2xl font-bold text-white">50K+</div>
              <div className="text-xs text-muted-foreground">Players</div>
            </div>
            <div className="text-center p-4 surface-card" data-testid="stat-prizes">
              <div className="text-2xl font-bold gradient-text">$120M+</div>
              <div className="text-xs text-muted-foreground">Prizes Paid</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Tournaments */}
      <section className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse" />
                Live Tournaments
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">Repeat.gg free events &amp; GamerSaloon brackets running right now</p>
            </div>
            <Link href="/tournaments">
              <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 gap-1" data-testid="link-view-all-tournaments">
                View All <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {LIVE_TOURNAMENTS.map((t, i) => (
              <motion.div key={t.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <TournamentCard t={t} />
              </motion.div>
            ))}
          </div>

          <div className="mt-4 flex gap-3">
            <a href={REPEAT_URL} target="_blank" rel="noopener noreferrer" data-testid="link-home-repeat-banner">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-lg hover:border-primary/60 transition-colors cursor-pointer text-sm">
                <Gift className="w-4 h-4 text-primary" />
                <span className="text-white font-medium">Repeat.gg</span>
                <span className="text-muted-foreground">— Free tournaments</span>
                <ExternalLink className="w-3 h-3 text-primary" />
              </div>
            </a>
            <a href={GAMERSALOON_URL} target="_blank" rel="noopener noreferrer" data-testid="link-home-gs-banner">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500/10 border border-orange-500/30 rounded-lg hover:border-orange-500/60 transition-colors cursor-pointer text-sm">
                <DollarSign className="w-4 h-4 text-orange-400" />
                <span className="text-white font-medium">GamerSaloon</span>
                <span className="text-muted-foreground">— $120M+ paid</span>
                <ExternalLink className="w-3 h-3 text-orange-400" />
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* H2H & Bets */}
      <section className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Swords className="w-6 h-6 text-secondary" />
                H2H &amp; Solo Bets
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">Head-to-head wagers and prop bets via Players Lounge</p>
            </div>
            <Link href="/challenges">
              <Button variant="ghost" size="sm" className="text-secondary hover:text-secondary/80 gap-1" data-testid="link-view-all-h2h">
                View All <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {OPEN_MATCHES.map((m, i) => (
              <motion.div key={m.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <MatchCard m={m} />
              </motion.div>
            ))}
          </div>

          <div className="mt-4">
            <a href={PL_URL} target="_blank" rel="noopener noreferrer" data-testid="link-home-pl-banner">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-secondary/10 border border-secondary/30 rounded-lg hover:border-secondary/60 transition-colors cursor-pointer text-sm">
                <Swords className="w-4 h-4 text-secondary" />
                <span className="text-white font-medium">Players Lounge</span>
                <span className="text-muted-foreground">— ELO-matched wagers, instant payouts</span>
                <ExternalLink className="w-3 h-3 text-secondary" />
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-10">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Gift, color: "text-primary bg-primary/10", title: "1. Pick Your Format", desc: "Free Repeat.gg tournaments, paid GamerSaloon brackets, or H2H wagers on Players Lounge." },
              { icon: Gamepad2, color: "text-secondary bg-secondary/10", title: "2. Play Your Games", desc: "Compete in your normal matches — no set times on Repeat.gg, instant head-to-head on Players Lounge." },
              { icon: Trophy, color: "text-yellow-400 bg-yellow-500/10", title: "3. Win Real Cash", desc: "Top performers and winners get paid directly. Prizes go straight to your account." },
            ].map(s => (
              <div key={s.title} className="text-center">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${s.color}`}>
                  <s.icon className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{s.title}</h3>
                <p className="text-muted-foreground text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 mb-8">
        <div className="max-w-4xl mx-auto text-center surface-card p-12 rounded-2xl">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Compete?</h2>
          <p className="text-muted-foreground mb-8">Free tournaments running every hour. H2H wagers open 24/7.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/tournaments">
              <Button size="lg" className="gradient-btn px-10 h-12 text-base" data-testid="button-cta-tournaments">
                <Trophy className="w-5 h-5 mr-2" />Browse Tournaments
              </Button>
            </Link>
            <Link href="/challenges">
              <Button size="lg" variant="outline" className="h-12 text-base border-secondary/60 text-secondary hover:bg-secondary/10" data-testid="button-cta-h2h">
                <Swords className="w-5 h-5 mr-2" />Find H2H Match
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
