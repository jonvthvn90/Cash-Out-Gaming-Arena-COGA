import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ExternalLink, Trophy, Users, DollarSign, Gamepad2, Star, 
  Shield, Zap, Monitor, Smartphone, Check, X, ChevronRight,
  Globe, MapPin, Calendar, CreditCard, Award
} from "lucide-react";
import { useState } from "react";

interface EsportsSite {
  id: number;
  slug: string;
  name: string;
  description: string;
  longDescription: string;
  logoUrl: string;
  websiteUrl: string;
  referralUrl: string;
  founded: string;
  headquarters: string;
  totalPrizesPaid: string;
  registeredUsers: string;
  platforms: string[];
  paymentMethods: string[];
  competitionTypes: string[];
  gameIds: string[];
  entryFeeRange: string;
  prizeRange: string;
  features: Record<string, string>;
  pros: string[];
  cons: string[];
  rating: number;
  featured: boolean;
}

interface GameConfig {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
}

const GAME_NAME_MAP: Record<string, string> = {
  madden: "Madden NFL",
  eafc: "EA FC",
  nba2k: "NBA 2K",
  cod: "Call of Duty",
  warzone: "Warzone",
  fortnite: "Fortnite",
  valorant: "Valorant",
  cs2: "Counter-Strike 2",
  pubg: "PUBG",
  rocketleague: "Rocket League",
  lol: "League of Legends",
  dota2: "Dota 2",
  mortalkombat: "Mortal Kombat 1",
  streetfighter: "Street Fighter 6",
  brawlstars: "Brawl Stars",
  battlefield6: "Battlefield",
  mlbtheshow: "MLB The Show",
  marvelrivals: "Marvel Rivals",
};

function SiteDetailView({ site, gameConfigs, onBack }: { site: EsportsSite; gameConfigs: GameConfig[]; onBack: () => void }) {
  const siteGames = site.gameIds?.map(id => ({
    id,
    name: GAME_NAME_MAP[id] || id,
    config: gameConfigs?.find(g => g.id === id)
  })) || [];

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack} className="text-muted-foreground mb-2" data-testid="button-back-to-sites">
        <ChevronRight className="w-4 h-4 mr-1 rotate-180" /> Back to All Sites
      </Button>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 space-y-6">
          <Card className="bg-card/50 border-white/10">
            <CardContent className="p-6">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-16 h-16 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Trophy className="w-8 h-8 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-2xl font-bold text-white" data-testid="text-site-name">{site.name}</h1>
                    {site.featured && (
                      <Badge className="bg-primary/20 text-primary border-primary">
                        <Star className="w-3 h-3 mr-1" /> Featured
                      </Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground mt-1">{site.description}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <DollarSign className="w-5 h-5 text-green-400 mx-auto mb-1" />
                  <p className="text-sm font-bold text-white" data-testid="text-prizes-paid">{site.totalPrizesPaid}</p>
                  <p className="text-xs text-muted-foreground">Prizes Paid</p>
                </div>
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <Users className="w-5 h-5 text-blue-400 mx-auto mb-1" />
                  <p className="text-sm font-bold text-white" data-testid="text-registered-users">{site.registeredUsers}</p>
                  <p className="text-xs text-muted-foreground">Players</p>
                </div>
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <Calendar className="w-5 h-5 text-purple-400 mx-auto mb-1" />
                  <p className="text-sm font-bold text-white" data-testid="text-founded">{site.founded}</p>
                  <p className="text-xs text-muted-foreground">Founded</p>
                </div>
                <div className="text-center p-3 bg-background/50 rounded-lg">
                  <Award className="w-5 h-5 text-yellow-400 mx-auto mb-1" />
                  <p className="text-sm font-bold text-white" data-testid="text-rating">{site.rating}/100</p>
                  <p className="text-xs text-muted-foreground">Rating</p>
                </div>
              </div>

              <a href={site.referralUrl || site.websiteUrl} target="_blank" rel="noopener noreferrer">
                <Button className="w-full bg-primary text-black font-bold text-lg py-6" data-testid="button-visit-site-hero">
                  <ExternalLink className="w-5 h-5 mr-2" />
                  Join {site.name} Now
                </Button>
              </a>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-primary" />
                Available Games ({siteGames.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {siteGames.map(game => (
                  <div key={game.id} className="flex items-center gap-2 p-3 bg-background/50 rounded-lg" data-testid={`text-game-${game.id}`}>
                    <Gamepad2 className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="text-sm text-white truncate">{game.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <p className="text-sm text-muted-foreground leading-relaxed">{site.longDescription}</p>

          <Card className="bg-card/50 border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                Key Features
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                {site.features && Object.entries(site.features).map(([key, value]) => (
                  <div key={key} className="flex items-start gap-3 p-3 bg-background/50 rounded-lg">
                    <Shield className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-white capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                      <p className="text-xs text-muted-foreground">{String(value)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:w-80 space-y-4">
          <Card className="bg-card/50 border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-white">Quick Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">{site.headquarters}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <DollarSign className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Entry: {site.entryFeeRange}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Trophy className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Prizes: {site.prizeRange}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Globe className="w-4 h-4 text-muted-foreground" />
                <a href={site.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate" data-testid="link-website">
                  {site.websiteUrl.replace('https://', '')}
                </a>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-white flex items-center gap-2">
                <Monitor className="w-4 h-4" /> Platforms
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5">
                {site.platforms?.map(p => (
                  <Badge key={p} variant="outline" className="text-xs">{p}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4" /> Payment Methods
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5">
                {site.paymentMethods?.map(p => (
                  <Badge key={p} variant="outline" className="text-xs">{p}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-white flex items-center gap-2">
                <Zap className="w-4 h-4" /> Competition Types
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                {site.competitionTypes?.map(t => (
                  <div key={t} className="flex items-center gap-2 text-sm">
                    <ChevronRight className="w-3 h-3 text-primary" />
                    <span className="text-muted-foreground">{t}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-white">Pros & Cons</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                {site.pros?.slice(0, 5).map((pro, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <Check className="w-3.5 h-3.5 text-green-400 mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground">{pro}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5">
                {site.cons?.slice(0, 3).map((con, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <X className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground">{con}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <a href={site.referralUrl || site.websiteUrl} target="_blank" rel="noopener noreferrer">
            <Button className="w-full bg-primary text-black font-bold" data-testid="button-visit-site-sidebar">
              <ExternalLink className="w-4 h-4 mr-2" />
              Sign Up Free
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}

function SiteCard({ site, onClick }: { site: EsportsSite; onClick: () => void }) {
  return (
    <Card className="bg-card/50 border-white/10 hover-elevate cursor-pointer overflow-visible" onClick={onClick} data-testid={`card-site-${site.slug}`}>
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
            <Trophy className="w-7 h-7 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="font-bold text-white text-lg">{site.name}</h3>
              {site.featured && (
                <Badge className="bg-primary/20 text-primary border-primary text-xs">
                  <Star className="w-3 h-3 mr-1" /> Featured
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{site.description}</p>
            
            <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3 flex-wrap">
              <div className="flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-green-400" />
                <span>{site.totalPrizesPaid} paid</span>
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-blue-400" />
                <span>{site.registeredUsers} players</span>
              </div>
              <div className="flex items-center gap-1">
                <Gamepad2 className="w-3.5 h-3.5 text-purple-400" />
                <span>{site.gameIds?.length || 0} games</span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {site.competitionTypes?.slice(0, 3).map(t => (
                <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
              ))}
              {(site.competitionTypes?.length || 0) > 3 && (
                <Badge variant="outline" className="text-xs">+{(site.competitionTypes?.length || 0) - 3} more</Badge>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10 gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {site.platforms?.slice(0, 4).map(p => (
              <Badge key={p} variant="outline" className="text-xs bg-white/5">{p}</Badge>
            ))}
          </div>
          <a 
            href={site.referralUrl || site.websiteUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            <Button size="sm" className="bg-primary text-black font-semibold gap-1.5" data-testid={`button-join-${site.slug}`}>
              <ExternalLink className="w-3.5 h-3.5" />
              Join Now
            </Button>
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Compete() {
  const [selectedSite, setSelectedSite] = useState<EsportsSite | null>(null);
  const [filterGame, setFilterGame] = useState<string>("all");

  const { data: sites, isLoading } = useQuery<EsportsSite[]>({
    queryKey: ["/api/esports-sites"],
  });

  const { data: gameConfigs } = useQuery<GameConfig[]>({
    queryKey: ["/api/game-config"],
  });

  const availableGames = Array.from(
    new Set(sites?.flatMap(s => s.gameIds || []) || [])
  ).sort();

  const filteredSites = filterGame === "all" 
    ? sites 
    : sites?.filter(s => s.gameIds?.includes(filterGame));

  if (selectedSite) {
    return (
      <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <SiteDetailView 
          site={selectedSite} 
          gameConfigs={gameConfigs || []} 
          onBack={() => setSelectedSite(null)} 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">
          Compete for Cash
        </h1>
        <p className="text-muted-foreground text-lg">
          Discover the best esports platforms to compete in tournaments, 1v1 matches, and team competitions for real money.
        </p>
      </div>

      <Tabs defaultValue="all" className="mb-8">
        <TabsList className="bg-card/50 border border-white/10 flex-wrap h-auto gap-1 p-1">
          <TabsTrigger 
            value="all" 
            onClick={() => setFilterGame("all")}
            className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary"
            data-testid="tab-game-all"
          >
            All Games
          </TabsTrigger>
          {availableGames.map(gameId => (
            <TabsTrigger 
              key={gameId} 
              value={gameId}
              onClick={() => setFilterGame(gameId)}
              className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary"
              data-testid={`tab-game-${gameId}`}
            >
              {GAME_NAME_MAP[gameId] || gameId}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-48 bg-card/50 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : !filteredSites || filteredSites.length === 0 ? (
        <Card className="bg-card/50 border-white/10">
          <CardContent className="py-16 text-center">
            <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Sites Found</h3>
            <p className="text-muted-foreground">
              {filterGame !== "all" 
                ? `No platforms currently listed for ${GAME_NAME_MAP[filterGame] || filterGame}. Check back soon!`
                : "Esports sites are being added. Check back soon!"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredSites.map(site => (
            <SiteCard 
              key={site.id} 
              site={site} 
              onClick={() => setSelectedSite(site)} 
            />
          ))}
        </div>
      )}

      <div className="mt-12 text-center">
        <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-primary/30">
          <CardContent className="py-8">
            <Trophy className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Know a Great Esports Platform?</h3>
            <p className="text-muted-foreground mb-4">
              We're always looking to add more competition sites to our directory.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
