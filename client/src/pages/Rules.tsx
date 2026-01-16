import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  BookOpen, 
  Gamepad2, 
  Trophy, 
  Shield, 
  AlertCircle, 
  DollarSign,
  Clock,
  Users,
  Target,
  Gavel
} from "lucide-react";

interface CompetitionRule {
  id: number;
  organizer: string;
  gameId: string;
  format: string;
  title: string;
  description: string;
  eligibility: any;
  matchSettings: any;
  scoringRules: any;
  disputeProcess: any;
  prizeInfo: any;
}

interface GameConfig {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
}

const ORGANIZER_INFO: Record<string, { name: string; color: string; description: string }> = {
  cashout: { 
    name: "Cash Out Gaming Arena", 
    color: "bg-primary text-black",
    description: "Official platform standard rules"
  },
  "1v1me": { 
    name: "1v1Me", 
    color: "bg-purple-600 text-white",
    description: "Esports staking platform"
  },
  playerslounge: { 
    name: "Players Lounge", 
    color: "bg-blue-600 text-white",
    description: "Competitive gaming platform"
  },
  repeatgg: { 
    name: "Repeat.gg", 
    color: "bg-green-600 text-white",
    description: "Daily tournament platform"
  },
  checkmate: { 
    name: "Checkmate Gaming", 
    color: "bg-orange-600 text-white",
    description: "Competitive ladder platform"
  }
};

const CATEGORY_NAMES: Record<string, string> = {
  sports: "Sports",
  fighting: "Fighting",
  battle_royale: "Battle Royale",
  tactical_shooter: "Tactical Shooter",
  moba: "MOBA",
  racing: "Racing/Sports",
  hero_shooter: "Hero Shooter",
  other: "Other"
};

export default function RulesPage() {
  const [selectedGame, setSelectedGame] = useState<string>("all");
  const [selectedOrganizer, setSelectedOrganizer] = useState<string>("cashout");

  const { data: rules, isLoading: rulesLoading } = useQuery<CompetitionRule[]>({
    queryKey: ["/api/competition-rules"]
  });

  const { data: games } = useQuery<GameConfig[]>({
    queryKey: ["/api/game-config"]
  });

  const filteredRules = rules?.filter(rule => {
    const matchesGame = selectedGame === "all" || rule.gameId === selectedGame;
    const matchesOrganizer = selectedOrganizer === "all" || rule.organizer === selectedOrganizer;
    return matchesGame && matchesOrganizer;
  }) || [];

  const gameById = (gameId: string) => games?.find(g => g.id === gameId);

  const renderJsonSection = (title: string, data: any, icon: any) => {
    if (!data) return null;
    const Icon = icon;
    
    return (
      <div className="space-y-2">
        <h4 className="font-semibold text-white flex items-center gap-2">
          <Icon className="w-4 h-4 text-primary" />
          {title}
        </h4>
        <div className="bg-background/50 rounded-lg p-3 space-y-1">
          {Object.entries(data).map(([key, value]) => (
            <div key={key} className="flex flex-col sm:flex-row sm:justify-between gap-1 text-sm">
              <span className="text-muted-foreground capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}:
              </span>
              <span className="text-white font-medium text-right">
                {typeof value === 'object' 
                  ? Array.isArray(value) 
                    ? value.join(", ")
                    : JSON.stringify(value)
                  : String(value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white font-display flex items-center gap-3">
          <BookOpen className="w-8 h-8 text-primary" />
          Competition Rules
        </h1>
        <p className="text-muted-foreground mt-2">
          Official esports rules for all supported games. Review match settings, scoring, and dispute processes.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 mb-6">
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">Filter by Organizer</label>
          <Select value={selectedOrganizer} onValueChange={setSelectedOrganizer}>
            <SelectTrigger className="bg-card border-white/10" data-testid="select-organizer">
              <SelectValue placeholder="Select organizer" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Organizers</SelectItem>
              <SelectItem value="cashout">Cash Out Gaming Arena (Standard)</SelectItem>
              <SelectItem value="1v1me">1v1Me</SelectItem>
              <SelectItem value="playerslounge">Players Lounge</SelectItem>
              <SelectItem value="repeatgg">Repeat.gg</SelectItem>
              <SelectItem value="checkmate">Checkmate Gaming</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-sm text-muted-foreground mb-2 block">Filter by Game</label>
          <Select value={selectedGame} onValueChange={setSelectedGame}>
            <SelectTrigger className="bg-card border-white/10" data-testid="select-game">
              <SelectValue placeholder="Select game" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Games</SelectItem>
              {games?.map(game => (
                <SelectItem key={game.id} value={game.id}>{game.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedOrganizer === "cashout" && (
        <Card className="bg-primary/10 border-primary/30 mb-6">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Shield className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-white">Cash Out Gaming Arena Standard Rules</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  These are the official platform rules used for all matches, tournaments, and wagers on Cash Out Gaming Arena. 
                  Platform fee is $0.50 (charged to winner only). Minimum wager is $1.00.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {rulesLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="bg-card border-white/10">
              <CardContent className="p-6">
                <div className="h-6 bg-white/5 animate-pulse rounded w-1/3 mb-4" />
                <div className="h-4 bg-white/5 animate-pulse rounded w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredRules.length === 0 ? (
        <Card className="bg-card border-white/10">
          <CardContent className="p-12 text-center">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white">No Rules Found</h3>
            <p className="text-muted-foreground mt-2">
              No competition rules match your current filters. Try adjusting the organizer or game selection.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Accordion type="multiple" className="space-y-4">
          {filteredRules.map((rule) => {
            const game = gameById(rule.gameId);
            const organizerInfo = ORGANIZER_INFO[rule.organizer];
            
            return (
              <AccordionItem 
                key={rule.id} 
                value={String(rule.id)}
                className="border border-white/10 rounded-lg bg-card overflow-hidden"
              >
                <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-white/5" data-testid={`rule-${rule.id}`}>
                  <div className="flex items-center gap-4 text-left w-full">
                    {game?.imageUrl && (
                      <img 
                        src={game.imageUrl} 
                        alt={game.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold text-white">{rule.title}</h3>
                        <Badge className={organizerInfo?.color || "bg-muted"}>
                          {organizerInfo?.name || rule.organizer}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {rule.format}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {rule.description}
                      </p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-6">
                  <div className="grid gap-6 md:grid-cols-2 pt-4 border-t border-white/10">
                    {renderJsonSection("Eligibility", rule.eligibility, Users)}
                    {renderJsonSection("Match Settings", rule.matchSettings, Gamepad2)}
                    {renderJsonSection("Scoring Rules", rule.scoringRules, Target)}
                    {renderJsonSection("Dispute Process", rule.disputeProcess, Gavel)}
                    {renderJsonSection("Prize Information", rule.prizeInfo, DollarSign)}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      )}

      <Card className="mt-8 bg-card border-white/10">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-primary" />
            Important Notes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            <strong className="text-white">Platform Fee:</strong> Cash Out Gaming Arena charges a flat $0.50 platform fee, 
            which is only deducted from the winner's payout. There is no fee for losing players.
          </p>
          <p>
            <strong className="text-white">Verification:</strong> Games with API support will automatically verify match results. 
            For other games, manual screenshot submission is required.
          </p>
          <p>
            <strong className="text-white">Disputes:</strong> All disputes must be filed within the timeframe specified in the rules. 
            Admin decisions are final. Provide clear evidence (screenshots, VODs) to support your claim.
          </p>
          <p>
            <strong className="text-white">Fair Play:</strong> Cheating, exploiting, smurfing, and collusion are strictly prohibited. 
            Violations may result in account suspension and forfeiture of funds.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
