import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Target, Trophy, DollarSign, TrendingUp, CheckCircle, Circle, Gamepad2, Award, Zap, Monitor, Smartphone, BookOpen } from "lucide-react";
import { GameRulesDialog } from "@/components/GameRulesDialog";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Challenge, ChallengeEntry } from "@shared/schema";

interface GameConfig {
  id: string;
  name: string;
  category: string;
  platforms: string[];
  apiProvider: string | null;
  apiAvailable: boolean;
  imageUrl: string;
  description: string;
  verificationRequired?: string[];
}

const METRIC_LABELS: Record<string, string> = {
  kills: "Kills",
  xp: "XP",
  points: "Points",
  score: "Score",
  wins: "Wins",
  assists: "Assists",
  goals: "Goals",
  touchdowns: "Touchdowns",
  threepointers: "3-Pointers"
};

const GAME_METRICS: Record<string, string[]> = {
  madden: ["touchdowns", "score", "points"],
  nba2k: ["threepointers", "points", "assists"],
  eafc: ["goals", "assists", "score"],
  mlbtheshow: ["score", "points"],
  streetfighter: ["wins", "score"],
  mortalkombat: ["wins", "score"],
  pubg: ["kills", "wins"],
  fortnite: ["kills", "wins"],
  warzone: ["kills", "wins"],
  cs2: ["kills", "wins"],
  valorant: ["kills", "assists", "wins"],
  cod: ["kills", "score"],
  dota2: ["kills", "assists", "xp"],
  lol: ["kills", "assists", "xp"],
  rocketleague: ["goals", "assists", "score"],
  brawlstars: ["kills", "wins", "score"],
  battlefield6: ["kills", "score"],
  rainbow6: ["kills", "wins", "assists"]
};

const TIER_PRIZES = [5, 10, 20, 50];
const TIER_LABELS = ["Tier 1", "Tier 2", "Tier 3", "Tier 4"];

export default function Challenges() {
  const { toast } = useToast();
  const [scoreInput, setScoreInput] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [selectedGame, setSelectedGame] = useState<string>("");
  const [selectedMetric, setSelectedMetric] = useState<string>("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const { data: gameConfigs, isLoading: gamesLoading } = useQuery<GameConfig[]>({
    queryKey: ["/api/game-config"]
  });

  const { data: challenges, isLoading } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges"]
  });

  const { data: userChallenges } = useQuery<(ChallengeEntry & { challenge: Challenge })[]>({
    queryKey: ["/api/user/challenges"]
  });

  const { data: userProfile } = useQuery<any>({
    queryKey: ["/api/user/profile"]
  });

  const createInstantChallenge = useMutation({
    mutationFn: async ({ gameId, metric }: { gameId: string; metric: string }) => {
      return apiRequest("POST", "/api/challenges/instant", { gameId, metric });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/challenges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
      setCreateDialogOpen(false);
      setSelectedGame("");
      setSelectedMetric("");
      toast({
        title: "Challenge Started",
        description: "Start playing to complete the tier goals and earn prizes!"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to start challenge",
        description: error.message || "Could not create challenge",
        variant: "destructive"
      });
    }
  });

  const joinChallenge = useMutation({
    mutationFn: async (challengeId: number) => {
      return apiRequest("POST", `/api/challenges/${challengeId}/join`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/challenges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
      toast({
        title: "Joined Challenge",
        description: "Start playing to complete the tier goals and earn prizes!"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to join",
        description: error.message || "Could not join challenge",
        variant: "destructive"
      });
    }
  });

  const submitScore = useMutation({
    mutationFn: async ({ challengeId, score, proofUrl }: { challengeId: number; score: number; proofUrl?: string }) => {
      return apiRequest("POST", `/api/challenges/${challengeId}/submit`, { score, proofUrl });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/challenges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
      setScoreInput("");
      setProofUrl("");
      setSubmitDialogOpen(false);
      
      if (data.newEarnings > 0) {
        toast({
          title: "Tier Completed!",
          description: `You earned $${data.newEarnings.toFixed(2)}! Keep going to unlock more tiers.`
        });
      } else {
        toast({
          title: "Score Submitted",
          description: "Keep playing to reach the next tier goal!"
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Failed to submit",
        description: error.message || "Could not submit score",
        variant: "destructive"
      });
    }
  });

  const activeChallenges = challenges?.filter(c => c.status === "active") || [];
  const myEntries = userChallenges || [];

  const availableMetrics = selectedGame ? (GAME_METRICS[selectedGame] || ["score"]) : [];

  const TierProgress = ({ challenge, entry, compact = false }: { challenge: Challenge; entry?: ChallengeEntry; compact?: boolean }) => {
    const tiers = [
      { target: challenge.tier1Target, description: challenge.tier1Description, prize: TIER_PRIZES[0], completed: entry?.tier1Completed },
      { target: challenge.tier2Target, description: challenge.tier2Description, prize: TIER_PRIZES[1], completed: entry?.tier2Completed },
      { target: challenge.tier3Target, description: challenge.tier3Description, prize: TIER_PRIZES[2], completed: entry?.tier3Completed },
      { target: challenge.tier4Target, description: challenge.tier4Description, prize: TIER_PRIZES[3], completed: entry?.tier4Completed }
    ];

    if (compact) {
      return (
        <div className="flex items-center gap-2">
          {tiers.map((tier, i) => (
            <div key={i} className="flex items-center gap-1">
              <Badge 
                variant={tier.completed ? "default" : "outline"} 
                className={`text-xs px-1.5 py-0.5 ${tier.completed ? "bg-green-500/20 text-green-400 border-green-500" : ""}`}
              >
                ${tier.prize}
              </Badge>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {tiers.map((tier, i) => (
          <div key={i} className={`flex items-start gap-3 p-3 rounded-md ${tier.completed ? "bg-green-500/10" : "bg-white/5"}`}>
            <div className="flex-shrink-0 mt-0.5">
              {tier.completed ? (
                <CheckCircle className="w-5 h-5 text-green-400" />
              ) : (
                <Circle className="w-5 h-5 text-muted-foreground" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-sm">{TIER_LABELS[i]}</span>
                <Badge className={tier.completed ? "bg-green-500/20 text-green-400 border-green-500" : "bg-green-500/20 text-green-400 border-green-500"}>
                  ${tier.prize}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {tier.description || `Reach ${tier.target} ${METRIC_LABELS[challenge.metric] || challenge.metric}`}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Target: {tier.target.toLocaleString()} {METRIC_LABELS[challenge.metric] || challenge.metric}
              </p>
            </div>
          </div>
        ))}
        <div className="text-center text-sm text-muted-foreground pt-2">
          <Trophy className="w-4 h-4 inline-block mr-1 text-yellow-500" />
          Complete all tiers to earn <span className="font-semibold text-green-400">$85</span> total!
        </div>
      </div>
    );
  };

  const GameCard = ({ game }: { game: GameConfig }) => (
    <Card 
      className={`bg-card/50 border-white/10 hover-elevate cursor-pointer ${selectedGame === game.id ? "ring-2 ring-primary" : ""}`}
      onClick={() => {
        setSelectedGame(game.id);
        setSelectedMetric("");
      }}
      data-testid={`card-game-${game.id}`}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <Gamepad2 className="w-8 h-8 text-primary" />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{game.name}</h3>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              {game.apiAvailable ? (
                <Badge variant="outline" className="text-xs bg-green-500/10 text-green-400 border-green-500/50">
                  API Ready
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs bg-purple-500/10 text-purple-400 border-purple-500/50">
                  Twitch Required
                </Badge>
              )}
              {game.platforms.includes("Mobile") && <Smartphone className="w-3 h-3 text-muted-foreground" />}
              {game.platforms.includes("PC") && <Monitor className="w-3 h-3 text-muted-foreground" />}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const ChallengeCard = ({ challenge, entry }: { challenge: Challenge; entry?: ChallengeEntry }) => {
    const gameConfig = gameConfigs?.find(g => g.id === challenge.gameId);
    const isJoined = !!entry;

    return (
      <Card className="bg-card/50 border-white/10 hover-elevate">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg font-semibold">{challenge.name}</CardTitle>
            </div>
            {isJoined ? (
              <Badge className="bg-primary/20 text-primary border-primary">Joined</Badge>
            ) : (
              <Badge className="bg-green-500/20 text-green-400 border-green-500">Active</Badge>
            )}
          </div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">{gameConfig?.name || challenge.gameId}</p>
            <GameRulesDialog 
              gameId={challenge.gameId}
              gameName={gameConfig?.name || challenge.gameId}
              trigger={
                <Button variant="ghost" size="sm" className="h-6 px-2 gap-1 text-xs" data-testid={`button-rules-challenge-${challenge.id}`}>
                  <BookOpen className="w-3 h-3" />
                  Rules
                </Button>
              }
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <div className="flex items-center gap-1.5">
              <Target className="w-4 h-4 text-primary" />
              <span>{METRIC_LABELS[challenge.metric] || challenge.metric}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-green-400" />
              <span>$3 entry</span>
            </div>
            {entry && (
              <div className="flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-yellow-400" />
                <span>Score: {entry.currentScore?.toLocaleString() || 0}</span>
              </div>
            )}
          </div>

          {challenge.description && (
            <p className="text-sm text-muted-foreground">{challenge.description}</p>
          )}

          <Separator className="bg-white/10" />
          
          <div>
            <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-yellow-500" />
              Prize Tiers
            </h4>
            <TierProgress challenge={challenge} entry={entry} compact />
          </div>

          <div className="flex gap-2 pt-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button 
                  variant="outline"
                  className="flex-1"
                  data-testid={`button-view-challenge-${challenge.id}`}
                >
                  View Goals
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-white/10 max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Gamepad2 className="w-5 h-5 text-primary" />
                    {challenge.name}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <p className="text-sm text-muted-foreground">
                    Complete each tier to earn increasing prizes. Submit your score after playing to track progress.
                  </p>
                  <TierProgress challenge={challenge} entry={entry} />
                </div>
              </DialogContent>
            </Dialog>
            
            {!isJoined ? (
              <Button 
                onClick={() => joinChallenge.mutate(challenge.id)}
                disabled={joinChallenge.isPending}
                className="flex-1"
                data-testid={`button-join-challenge-${challenge.id}`}
              >
                Join ($3.50)
              </Button>
            ) : (
              <Dialog open={submitDialogOpen && selectedChallenge?.id === challenge.id} onOpenChange={(open) => {
                setSubmitDialogOpen(open);
                if (open) setSelectedChallenge(challenge);
              }}>
                <DialogTrigger asChild>
                  <Button 
                    className="flex-1"
                    onClick={() => setSelectedChallenge(challenge)}
                    data-testid={`button-submit-score-${challenge.id}`}
                  >
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Submit Score
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-white/10">
                  <DialogHeader>
                    <DialogTitle>Submit Your Score</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <p className="text-sm text-muted-foreground">
                      Enter your {METRIC_LABELS[challenge.metric] || "score"} to see if you've completed any tiers!
                    </p>
                    <div className="space-y-2">
                      <Label>Your {METRIC_LABELS[challenge.metric] || "Score"}</Label>
                      <Input
                        type="number"
                        min="0"
                        value={scoreInput}
                        onChange={(e) => setScoreInput(e.target.value)}
                        placeholder="Enter your score"
                        className="bg-background border-white/10"
                        data-testid="input-score"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Twitch VOD or Clip URL</Label>
                      <Input
                        type="url"
                        value={proofUrl}
                        onChange={(e) => setProofUrl(e.target.value)}
                        placeholder="https://twitch.tv/videos/..."
                        className="bg-background border-white/10"
                        data-testid="input-proof-url"
                      />
                      <p className="text-xs text-muted-foreground">Stream your gameplay for verification</p>
                    </div>
                    <Button
                      className="w-full"
                      onClick={() => submitScore.mutate({
                        challengeId: challenge.id,
                        score: parseInt(scoreInput),
                        proofUrl: proofUrl || undefined
                      })}
                      disabled={submitScore.isPending || !scoreInput}
                      data-testid="button-confirm-submit-score"
                    >
                      {submitScore.isPending ? "Submitting..." : "Submit Score"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isLoading || gamesLoading) {
    return (
      <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-10 w-48 bg-white/10 rounded" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 bg-white/5 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const gamesByCategory = gameConfigs?.reduce((acc, game) => {
    const category = game.category;
    if (!acc[category]) acc[category] = [];
    acc[category].push(game);
    return acc;
  }, {} as Record<string, GameConfig[]>) || {};

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold text-white mb-2">Instant Challenges</h1>
        <p className="text-muted-foreground">
          Pick a game, choose your metric, and compete against AI-generated goals to earn prizes instantly!
        </p>
      </div>

      <Tabs defaultValue="new" className="space-y-6">
        <TabsList className="bg-white/5">
          <TabsTrigger value="new" data-testid="tab-new-challenge">
            <Zap className="w-4 h-4 mr-2" />
            New Challenge
          </TabsTrigger>
          <TabsTrigger value="my" data-testid="tab-my-challenges">
            <Target className="w-4 h-4 mr-2" />
            My Challenges ({myEntries.length})
          </TabsTrigger>
          <TabsTrigger value="browse" data-testid="tab-browse">
            <Gamepad2 className="w-4 h-4 mr-2" />
            Browse Active
          </TabsTrigger>
        </TabsList>

        <TabsContent value="new" className="space-y-6">
          <Card className="bg-gradient-to-r from-primary/10 to-purple-500/10 border-white/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                Start Instant Challenge
              </CardTitle>
              <CardDescription>
                $3 entry + $0.50 platform fee. Complete tier goals to earn $5, $10, $20, or $50!
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <Label className="text-lg">1. Select a Game</Label>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {Object.entries(gamesByCategory).map(([category, games]) => (
                    <div key={category}>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
                        {category.replace("_", " ")}
                      </p>
                      <div className="space-y-2">
                        {games.map(game => (
                          <GameCard key={game.id} game={game} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedGame && (
                <div className="space-y-4 animate-in fade-in">
                  <Label className="text-lg">2. Choose Metric</Label>
                  <div className="flex flex-wrap gap-2">
                    {availableMetrics.map(metric => (
                      <Button
                        key={metric}
                        variant={selectedMetric === metric ? "default" : "outline"}
                        onClick={() => setSelectedMetric(metric)}
                        data-testid={`button-metric-${metric}`}
                      >
                        {METRIC_LABELS[metric] || metric}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {selectedGame && selectedMetric && (
                <div className="pt-4 animate-in fade-in">
                  <Button
                    size="lg"
                    className="w-full"
                    onClick={() => createInstantChallenge.mutate({ gameId: selectedGame, metric: selectedMetric })}
                    disabled={createInstantChallenge.isPending}
                    data-testid="button-start-challenge"
                  >
                    {createInstantChallenge.isPending ? "Starting..." : "Start Challenge ($3.50)"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="p-4 rounded-lg bg-white/5 border border-white/10">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              How It Works
            </h3>
            <ul className="text-sm text-muted-foreground space-y-1.5">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <span>Select a game and metric, then pay $3.50 to start instantly</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <span>AI generates personalized tier goals based on your chosen metric</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <span>Complete tier goals to earn prizes: $5, $10, $20, $50</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                <span>Submit your score with proof to claim prizes instantly to your wallet</span>
              </li>
            </ul>
          </div>
        </TabsContent>

        <TabsContent value="my" className="space-y-4">
          {myEntries.length === 0 ? (
            <Card className="bg-card/50 border-white/10 p-8 text-center">
              <Target className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">You haven't joined any challenges yet. Start one above!</p>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {myEntries.map(entry => (
                <ChallengeCard key={entry.id} challenge={entry.challenge} entry={entry} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="browse" className="space-y-4">
          {activeChallenges.length === 0 ? (
            <Card className="bg-card/50 border-white/10 p-8 text-center">
              <Target className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No active challenges right now. Start one above!</p>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {activeChallenges.map(challenge => {
                const entry = myEntries.find(e => e.challengeId === challenge.id);
                return <ChallengeCard key={challenge.id} challenge={challenge} entry={entry} />;
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
