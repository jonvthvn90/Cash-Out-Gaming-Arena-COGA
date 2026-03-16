import { useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Swords, Target, Clock, Users, ExternalLink,
  Zap, Shield, DollarSign, ChevronRight, TrendingUp,
  Star, Gift, Gamepad2, Trophy, Coins
} from "lucide-react";

const BUFF_GLOBAL_URL = "https://www.bf3jdsk2d.com/91DGTLN/51GJL6/";
const BUFF_IOS_URL    = "https://www.bf3jdsk2d.com/91DGTLN/ZQMP5/";
const BUFF_ANDROID_URL = "https://www.bf3jdsk2d.com/91DGTLN/DFR318/";
const PL_URL = "https://playerslounge.com/h2h?r=GGeezuz";

// ─── BUFF GAMES ────────────────────────────────────────────────────────────
interface BuffGame {
  id: number;
  name: string;
  image: string;
  genre: string;
  platform: string;
  reward: string;
  popular?: boolean;
}

const BUFF_GAMES: BuffGame[] = [
  { id: 1, name: "Fortnite", image: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=800&q=80", genre: "Battle Royale", platform: "PC · Console · Mobile", reward: "Up to 500 Buff coins/hr", popular: true },
  { id: 2, name: "Apex Legends", image: "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=800&q=80", genre: "Battle Royale", platform: "PC · Console", reward: "Up to 450 Buff coins/hr", popular: true },
  { id: 3, name: "League of Legends", image: "https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Lux_0.jpg", genre: "MOBA", platform: "PC", reward: "Up to 400 Buff coins/hr", popular: true },
  { id: 4, name: "Valorant", image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80", genre: "Tactical Shooter", platform: "PC", reward: "Up to 420 Buff coins/hr", popular: true },
  { id: 5, name: "Counter-Strike 2", image: "https://cdn.akamai.steamstatic.com/steam/apps/730/header.jpg", genre: "Tactical Shooter", platform: "PC", reward: "Up to 430 Buff coins/hr" },
  { id: 6, name: "Call of Duty: Warzone", image: "https://images.unsplash.com/photo-1552820728-8b83bb6b2b0c?auto=format&fit=crop&w=800&q=80", genre: "Battle Royale", platform: "PC · Console", reward: "Up to 400 Buff coins/hr" },
  { id: 7, name: "Overwatch 2", image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80", genre: "Team Shooter", platform: "PC · Console", reward: "Up to 390 Buff coins/hr" },
  { id: 8, name: "Dota 2", image: "https://cdn.akamai.steamstatic.com/steam/apps/570/header.jpg", genre: "MOBA", platform: "PC", reward: "Up to 380 Buff coins/hr" },
  { id: 9, name: "Rocket League", image: "https://cdn.akamai.steamstatic.com/steam/apps/252950/header.jpg", genre: "Sports", platform: "PC · Console", reward: "Up to 360 Buff coins/hr" },
  { id: 10, name: "PUBG", image: "https://cdn.akamai.steamstatic.com/steam/apps/578080/header.jpg", genre: "Battle Royale", platform: "PC", reward: "Up to 350 Buff coins/hr" },
  { id: 11, name: "Rainbow Six Siege", image: "https://images.unsplash.com/photo-1552820728-8b83bb6b2b0c?auto=format&fit=crop&w=800&q=80", genre: "Tactical Shooter", platform: "PC · Console", reward: "Up to 370 Buff coins/hr" },
  { id: 12, name: "Minecraft", image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80", genre: "Sandbox", platform: "PC · Console · Mobile", reward: "Up to 300 Buff coins/hr" },
  { id: 13, name: "Genshin Impact", image: "https://images.unsplash.com/photo-1614850523060-8da1d56ae167?auto=format&fit=crop&w=800&q=80", genre: "RPG", platform: "PC · Mobile · Console", reward: "Up to 320 Buff coins/hr" },
  { id: 14, name: "Dead by Daylight", image: "https://images.unsplash.com/photo-1493711662062-fa541f7f097d?auto=format&fit=crop&w=800&q=80", genre: "Survival Horror", platform: "PC · Console", reward: "Up to 340 Buff coins/hr" },
  { id: 15, name: "Fall Guys", image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80", genre: "Party Battle Royale", platform: "PC · Console", reward: "Up to 310 Buff coins/hr" },
  { id: 16, name: "Brawl Stars", image: "https://images.unsplash.com/photo-1493711662062-fa541f7f097d?auto=format&fit=crop&w=800&q=80", genre: "Mobile Brawler", platform: "Mobile", reward: "Up to 330 Buff coins/hr" },
  { id: 17, name: "PUBG Mobile", image: "https://cdn.akamai.steamstatic.com/steam/apps/578080/header.jpg", genre: "Battle Royale", platform: "Mobile", reward: "Up to 290 Buff coins/hr" },
  { id: 18, name: "Free Fire", image: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=800&q=80", genre: "Battle Royale", platform: "Mobile", reward: "Up to 280 Buff coins/hr" },
  { id: 19, name: "Clash Royale", image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80", genre: "Strategy", platform: "Mobile", reward: "Up to 270 Buff coins/hr" },
  { id: 20, name: "Wild Rift", image: "https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Lux_0.jpg", genre: "MOBA", platform: "Mobile", reward: "Up to 260 Buff coins/hr" },
];

function BuffGameCard({ g }: { g: BuffGame }) {
  const isMobileOnly = g.platform === "Mobile";
  return (
    <Card className="bg-card/50 border-white/10 overflow-hidden group hover-elevate flex flex-col" data-testid={`card-buff-game-${g.id}`}>
      <div className="relative h-28 overflow-hidden flex-shrink-0">
        <img src={g.image} alt={g.name} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        <div className="absolute top-2 left-2 flex gap-1.5">
          <Badge className="bg-primary/20 text-primary border border-primary/30 text-xs">{g.genre}</Badge>
          {g.popular && (
            <Badge className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs">
              <Star className="w-3 h-3 mr-1" />Hot
            </Badge>
          )}
        </div>
        <div className="absolute bottom-2 left-3 right-3">
          <h3 className="text-white font-bold text-sm truncate">{g.name}</h3>
          <p className="text-white/60 text-xs">{g.platform}</p>
        </div>
      </div>
      <CardContent className="p-3 flex-1">
        <div className="flex items-center gap-2 p-2 bg-primary/10 border border-primary/20 rounded-lg">
          <Coins className="w-4 h-4 text-primary flex-shrink-0" />
          <p className="text-xs text-primary font-semibold">{g.reward}</p>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">Play normally · Earn passively</p>
      </CardContent>
      <CardFooter className="p-3 pt-0">
        {isMobileOnly ? (
          <div className="flex gap-1.5 w-full">
            <a href={BUFF_IOS_URL} target="_blank" rel="noopener noreferrer" className="flex-1" data-testid={`link-buff-ios-${g.id}`}>
              <Button className="w-full gap-1 h-8 text-xs gradient-btn">
                <Gift className="w-3 h-3" />iOS
                <ExternalLink className="w-3 h-3 opacity-60" />
              </Button>
            </a>
            <a href={BUFF_ANDROID_URL} target="_blank" rel="noopener noreferrer" className="flex-1" data-testid={`link-buff-android-${g.id}`}>
              <Button variant="outline" className="w-full gap-1 h-8 text-xs border-primary/40 text-primary hover:bg-primary/10">
                <Gift className="w-3 h-3" />Android
                <ExternalLink className="w-3 h-3 opacity-60" />
              </Button>
            </a>
          </div>
        ) : (
          <a href={BUFF_GLOBAL_URL} target="_blank" rel="noopener noreferrer" className="w-full" data-testid={`link-buff-game-${g.id}`}>
            <Button className="w-full gap-2 h-8 text-sm gradient-btn">
              <Gift className="w-3 h-3" />Start Earning
              <ExternalLink className="w-3 h-3 ml-auto opacity-60" />
            </Button>
          </a>
        )}
      </CardFooter>
    </Card>
  );
}

// ─── PLAYERS LOUNGE MATCHES ────────────────────────────────────────────────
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
  { id: 1, type: "h2h", game: "Madden NFL", gameImage: "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=800&q=80", title: "Madden H2H — $10 Wager", wager: "$10", payout: "$18", status: "open", players: 0, maxPlayers: 2, platform: ["PlayStation", "Xbox"], mode: "Head-to-Head", metric: "Win the game", featured: true },
  { id: 2, type: "h2h", game: "NBA 2K", gameImage: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80", title: "NBA 2K H2H — $5 Wager", wager: "$5", payout: "$9", status: "open", players: 1, maxPlayers: 2, platform: ["PlayStation", "Xbox"], mode: "Head-to-Head", metric: "Win the game" },
  { id: 3, type: "h2h", game: "EA FC", gameImage: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80", title: "EA FC H2H — $25 Wager", wager: "$25", payout: "$45", status: "filling", players: 1, maxPlayers: 2, platform: ["PlayStation", "Xbox", "PC"], mode: "Head-to-Head", metric: "Win the match", featured: true },
  { id: 4, type: "h2h", game: "Call of Duty", gameImage: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80", title: "CoD Kills Race — $10 Wager", wager: "$10", payout: "$18", status: "open", players: 0, maxPlayers: 2, platform: ["PC", "PlayStation", "Xbox"], mode: "Kills Race", metric: "Most kills in 5 matches" },
  { id: 5, type: "h2h", game: "Warzone", gameImage: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80", title: "Warzone Placement — $20 Wager", wager: "$20", payout: "$36", status: "filling", players: 1, maxPlayers: 2, platform: ["PC", "PlayStation", "Xbox"], mode: "Placement Score", metric: "Best placement + kills (3 games)", featured: true },
  { id: 6, type: "h2h", game: "Fortnite", gameImage: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=800&q=80", title: "Fortnite Elims Race — $5 Wager", wager: "$5", payout: "$9", status: "open", players: 0, maxPlayers: 2, platform: ["PC", "PlayStation", "Xbox", "Switch"], mode: "Elimination Race", metric: "Most elims in 3 games" },
  { id: 7, type: "solo", game: "Madden NFL", gameImage: "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=800&q=80", title: "Madden Solo Bet — Score 28+ pts", wager: "$5", payout: "$9.50", status: "open", players: 34, maxPlayers: 100, platform: ["PlayStation", "Xbox"], mode: "Solo Bet", metric: "Score 28+ points in a game" },
  { id: 8, type: "solo", game: "NBA 2K", gameImage: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80", title: "NBA 2K Solo — Win by 10+", wager: "$10", payout: "$19", status: "filling", players: 67, maxPlayers: 100, platform: ["PlayStation", "Xbox"], mode: "Solo Bet", metric: "Win by 10+ points", featured: true },
  { id: 9, type: "solo", game: "EA FC", gameImage: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80", title: "EA FC Solo — Score 4+ Goals", wager: "$5", payout: "$9.50", status: "open", players: 21, maxPlayers: 100, platform: ["PlayStation", "Xbox", "PC"], mode: "Solo Bet", metric: "Score 4+ goals in one match" },
  { id: 10, type: "solo", game: "Call of Duty", gameImage: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80", title: "CoD Solo — 20+ Kills", wager: "$10", payout: "$19", status: "filling", players: 88, maxPlayers: 100, platform: ["PC", "PlayStation", "Xbox"], mode: "Solo Bet", metric: "Get 20+ kills in one match", featured: true },
  { id: 11, type: "solo", game: "Fortnite", gameImage: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=800&q=80", title: "Fortnite Solo — Top 10 Finish", wager: "$5", payout: "$9.50", status: "open", players: 12, maxPlayers: 100, platform: ["PC", "PlayStation", "Xbox", "Switch"], mode: "Solo Bet", metric: "Finish top 10 in a solo match" },
  { id: 12, type: "h2h", game: "Rocket League", gameImage: "https://cdn.akamai.steamstatic.com/steam/apps/252950/header.jpg", title: "Rocket League H2H — $15 Wager", wager: "$15", payout: "$27", status: "locked", players: 2, maxPlayers: 2, platform: ["PC", "PlayStation", "Xbox"], mode: "Head-to-Head", metric: "Best of 3 series", eloRequired: "Gold+" },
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
      <div className="relative h-28 overflow-hidden flex-shrink-0">
        <img src={m.gameImage} alt={m.game} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        <div className="absolute top-2 left-2 flex gap-1.5 flex-wrap">
          <Badge className={`${typeInfo.color} border text-xs`} data-testid={`badge-type-${m.id}`}>
            <TypeIcon className="w-3 h-3 mr-1" />{typeInfo.label}
          </Badge>
          <Badge className={`${status.color} border text-xs`} data-testid={`badge-status-${m.id}`}>
            {status.dot && <span className={`w-1.5 h-1.5 rounded-full mr-1 animate-pulse ${m.status === "open" ? "bg-green-400" : "bg-yellow-400"}`} />}
            {status.label}
          </Badge>
        </div>
        {m.featured && (
          <div className="absolute top-2 right-2">
            <Badge className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs"><Star className="w-3 h-3 mr-1" />Hot</Badge>
          </div>
        )}
        <div className="absolute bottom-2 left-3 right-3">
          <p className="text-white/60 text-xs font-medium uppercase tracking-wider">{m.game}</p>
          <h3 className="text-white font-bold text-sm leading-tight truncate">{m.title}</h3>
        </div>
      </div>

      <CardContent className="p-3 flex-1 space-y-2">
        <div className="flex items-center justify-between">
          <div><p className="text-xs text-muted-foreground">Wager</p><p className="text-lg font-black text-white" data-testid={`text-wager-${m.id}`}>{m.wager}</p></div>
          <div className="text-right"><p className="text-xs text-muted-foreground">Win</p><p className="text-lg font-black text-primary" data-testid={`text-payout-${m.id}`}>{m.payout}</p></div>
        </div>

        {isH2H ? (
          <div className="flex items-center gap-2">
            <div className={`flex-1 h-8 rounded-lg border flex items-center justify-center text-xs font-bold ${m.players >= 1 ? "bg-primary/20 border-primary/40 text-primary" : "bg-white/5 border-white/10 text-muted-foreground"}`}>
              {m.players >= 1 ? "Player 1 ✓" : "Open"}
            </div>
            <Swords className="w-3 h-3 text-muted-foreground flex-shrink-0" />
            <div className={`flex-1 h-8 rounded-lg border flex items-center justify-center text-xs font-bold ${m.players >= 2 ? "bg-primary/20 border-primary/40 text-primary" : "bg-white/5 border-white/10 text-muted-foreground"}`}>
              {m.players >= 2 ? "Player 2 ✓" : "You?"}
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Users className="w-3 h-3" />{m.players} bettors</span>
              <span>{fillPct}% full</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-1">
              <div className="bg-primary h-1 rounded-full" style={{ width: `${Math.min(fillPct, 100)}%` }} />
            </div>
          </div>
        )}

        <div className="bg-white/5 rounded-lg px-2 py-1.5 flex items-start gap-2">
          <Target className="w-3 h-3 text-secondary mt-0.5 flex-shrink-0" />
          <p className="text-xs text-muted-foreground">{m.metric}</p>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{m.mode}</span>
          <span className="text-white/40 truncate ml-2">{m.platform[0]}{m.platform.length > 1 ? ` +${m.platform.length - 1}` : ""}</span>
        </div>

        {m.eloRequired && (
          <div className="flex items-center gap-1 text-xs text-yellow-400">
            <Shield className="w-3 h-3" /><span>Requires {m.eloRequired} rank</span>
          </div>
        )}
      </CardContent>

      <CardFooter className="p-3 pt-0">
        <a href={PL_URL} target="_blank" rel="noopener noreferrer" className="w-full" data-testid={`link-enter-match-${m.id}`}>
          <Button className="w-full gap-2 h-8 text-sm" disabled={m.status === "locked"} variant={m.status === "locked" ? "secondary" : "default"}>
            {m.status === "locked" ? <><Clock className="w-3 h-3" />In Progress</> : isH2H ? <><Swords className="w-3 h-3" />Challenge Now</> : <><DollarSign className="w-3 h-3" />Place Bet</>}
            {m.status !== "locked" && <ExternalLink className="w-3 h-3 ml-auto opacity-60" />}
          </Button>
        </a>
      </CardFooter>
    </Card>
  );
}

// ─── PAGE ──────────────────────────────────────────────────────────────────
const GENRES = ["All", "Battle Royale", "Tactical Shooter", "MOBA", "Sports", "Team Shooter", "Mobile", "Sandbox", "RPG", "Survival Horror", "Strategy", "Party Battle Royale"];

export default function Challenges() {
  const [plTab, setPlTab] = useState<"all" | "h2h" | "solo">("all");
  const [buffGenre, setBuffGenre] = useState("All");
  const [showAllBuff, setShowAllBuff] = useState(false);

  const filteredBuff = BUFF_GAMES.filter(g =>
    buffGenre === "All" ? true :
    buffGenre === "Mobile" ? g.platform.includes("Mobile") :
    g.genre === buffGenre
  );
  const visibleBuff = showAllBuff ? filteredBuff : filteredBuff.slice(0, 8);

  const filteredPL = MATCHES.filter(m => {
    if (plTab === "h2h") return m.type === "h2h";
    if (plTab === "solo") return m.type === "solo";
    return true;
  });

  const h2hCount = MATCHES.filter(m => m.type === "h2h").length;
  const soloCount = MATCHES.filter(m => m.type === "solo").length;

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">

      {/* ── PLAYERS LOUNGE SECTION ── */}
      <section>
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-secondary/20 rounded-full mb-5 ring-1 ring-secondary/50">
            <Swords className="w-8 h-8 text-secondary" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-display font-black text-white mb-3 uppercase tracking-tight">
            H2H &amp; Solo Bets
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto mb-5">
            Head-to-head wagers and solo prop bets — powered by Players Lounge.
          </p>
          <a href={PL_URL} target="_blank" rel="noopener noreferrer" data-testid="link-players-lounge-banner">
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
            { label: "Open Now", value: MATCHES.filter(m => m.status === "open").length, icon: Zap, color: "text-green-400" },
            { label: "H2H Matches", value: h2hCount, icon: Swords, color: "text-secondary" },
            { label: "Solo Bets", value: soloCount, icon: Target, color: "text-primary" },
            { label: "Max Payout", value: "$45", icon: TrendingUp, color: "text-yellow-400" },
          ].map(stat => (
            <div key={stat.label} className="bg-card/40 border border-white/10 rounded-xl p-4 text-center">
              <stat.icon className={`w-5 h-5 mx-auto mb-2 ${stat.color}`} />
              <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <Tabs value={plTab} onValueChange={(v) => setPlTab(v as any)}>
            <TabsList className="bg-card border border-white/10">
              <TabsTrigger value="all" data-testid="tab-all">All ({MATCHES.length})</TabsTrigger>
              <TabsTrigger value="h2h" data-testid="tab-h2h"><Swords className="w-3 h-3 mr-1.5" />H2H ({h2hCount})</TabsTrigger>
              <TabsTrigger value="solo" data-testid="tab-solo"><Target className="w-3 h-3 mr-1.5" />Solo Bets ({soloCount})</TabsTrigger>
            </TabsList>
          </Tabs>
          <a href={PL_URL} target="_blank" rel="noopener noreferrer" data-testid="link-view-all-pl">
            <Button variant="outline" className="gap-2 border-secondary/40 text-secondary hover:bg-secondary/10">
              View All on Players Lounge<ExternalLink className="w-4 h-4" />
            </Button>
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredPL.map(m => <MatchCard key={m.id} m={m} />)}
        </div>

        <div className="mt-8 bg-gradient-to-r from-secondary/10 to-primary/10 border border-secondary/30 rounded-xl p-8 text-center">
          <Swords className="w-10 h-10 text-secondary mx-auto mb-4" />
          <h2 className="text-2xl font-black text-white mb-2">Ready to Wager?</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">ELO-matched opponents, instant payouts, no rake on your winnings.</p>
          <a href={PL_URL} target="_blank" rel="noopener noreferrer" data-testid="link-join-pl-cta">
            <Button size="lg" className="gap-2 text-base px-8 bg-secondary hover:bg-secondary/90 text-black font-bold">
              <Swords className="w-5 h-5" />Join Players Lounge Free<ExternalLink className="w-4 h-4" />
            </Button>
          </a>
        </div>
      </section>

      {/* ── DIVIDER ── */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10" /></div>
        <div className="relative flex justify-center">
          <span className="bg-background px-4 text-xs text-muted-foreground uppercase tracking-widest">Also on Cash Out Gaming Arena</span>
        </div>
      </div>

      {/* ── BUFF SECTION ── */}
      <section>
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-primary/20 rounded-full mb-5 ring-1 ring-primary/50">
            <Coins className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-black text-white mb-3 uppercase tracking-tight">
            Buff <span className="gradient-text">Challenges</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-2">
            Win credits towards cash and in-game rewards — just plug in and play your own way. No pressure, no competition required.
          </p>
          <p className="text-sm text-white/50 max-w-xl mx-auto mb-6">
            Buff runs in the background while you game. Every match earns you Buff coins redeemable for gift cards, game currency, and PayPal cash.
          </p>

          <a href={BUFF_GLOBAL_URL} target="_blank" rel="noopener noreferrer" data-testid="link-buff-banner">
            <div className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-primary/20 to-primary/10 border border-primary/40 rounded-xl hover:border-primary/70 transition-colors cursor-pointer group">
              <Gift className="w-5 h-5 text-primary" />
              <div className="text-left">
                <p className="text-white font-semibold text-sm">Powered by Buff.game</p>
                <p className="text-xs text-muted-foreground">20M+ gamers earning · Play any game · Redeem for cash</p>
              </div>
              <ChevronRight className="w-4 h-4 text-primary group-hover:translate-x-1 transition-transform" />
            </div>
          </a>
        </div>

        {/* How Buff Works */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { icon: Gamepad2, color: "text-primary bg-primary/10", title: "Play Your Games", desc: "Just game like you always do. Buff detects your session automatically — no manual tracking." },
            { icon: Coins, color: "text-yellow-400 bg-yellow-500/10", title: "Earn Buff Coins", desc: "Coins pile up every session based on time played and in-game milestones." },
            { icon: Trophy, color: "text-green-400 bg-green-500/10", title: "Cash Out Rewards", desc: "Swap coins for PayPal cash, Amazon gift cards, game currency, or skins." },
          ].map(s => (
            <div key={s.title} className="bg-card/40 border border-white/10 rounded-xl p-5 flex gap-4 items-start">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${s.color}`}>
                <s.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-white font-bold text-sm mb-1">{s.title}</p>
                <p className="text-xs text-muted-foreground">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Genre Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {GENRES.map(g => (
            <button
              key={g}
              onClick={() => { setBuffGenre(g); setShowAllBuff(false); }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${buffGenre === g ? "bg-primary/20 text-primary border-primary/40" : "bg-card/40 text-muted-foreground border-white/10 hover:border-white/30 hover:text-white"}`}
              data-testid={`filter-buff-${g.toLowerCase().replace(/ /g, '-')}`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {visibleBuff.map(g => <BuffGameCard key={g.id} g={g} />)}
        </div>

        {filteredBuff.length > 8 && (
          <div className="text-center mt-6">
            <Button variant="outline" onClick={() => setShowAllBuff(!showAllBuff)} data-testid="button-toggle-buff-games">
              {showAllBuff ? "Show Less" : `Show All ${filteredBuff.length} Games`}
              <ChevronRight className={`w-4 h-4 ml-1 transition-transform ${showAllBuff ? "rotate-90" : ""}`} />
            </Button>
          </div>
        )}

        <div className="mt-8 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/30 rounded-xl p-8 text-center">
          <Gift className="w-10 h-10 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-black text-white mb-2">Start Earning While You Play</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            20 million gamers already earning with Buff. Takes 2 minutes to set up — then just play your games.
          </p>
          <a href={BUFF_GLOBAL_URL} target="_blank" rel="noopener noreferrer" data-testid="link-join-buff-cta">
            <Button size="lg" className="gap-2 text-base px-8 gradient-btn font-bold">
              <Gift className="w-5 h-5" />Join Buff Free
              <ExternalLink className="w-4 h-4" />
            </Button>
          </a>
        </div>
      </section>
    </div>
  );
}
