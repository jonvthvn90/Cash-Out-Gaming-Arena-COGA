import { useMatches, useCreateMatch, Match } from "@/hooks/use-matches";
import { MatchCard } from "@/components/MatchCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Search, Gamepad2, Swords, Radio, ArrowLeft, DollarSign, BookOpen } from "lucide-react";
import { GameRulesDialog } from "@/components/GameRulesDialog";
import { useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";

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

interface CreateMatchForm {
  game: string;
  entryFee: number;
}

export default function Play() {
  const { data: matches, isLoading } = useMatches();
  const createMatch = useCreateMatch();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState("");
  const [selectedGameForBrowse, setSelectedGameForBrowse] = useState<GameConfig | null>(null);
  const [betAmount, setBetAmount] = useState("");
  const [selectedBetMatchId, setSelectedBetMatchId] = useState<number | null>(null);
  const [selectedBetSide, setSelectedBetSide] = useState<"player1" | "player2" | null>(null);
  
  const { data: gameConfigs } = useQuery<GameConfig[]>({
    queryKey: ["/api/game-config"]
  });

  const { data: dbGames } = useQuery<{ id: number; name: string }[]>({
    queryKey: ["/api/games"]
  });

  const { register, handleSubmit, reset, setValue } = useForm<CreateMatchForm>();

  const selectedGame = gameConfigs?.find(g => g.id === selectedGameId);

  const placeBet = useMutation({
    mutationFn: async ({ matchId, amount, predictedWinnerId }: { matchId: number; amount: number; predictedWinnerId: string }) => {
      return apiRequest("POST", "/api/bets", { matchId, amount, predictedWinnerId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
      setBetAmount("");
      setSelectedBetMatchId(null);
      setSelectedBetSide(null);
      toast({
        title: "Bet Placed",
        description: "Your wager has been placed successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Bet Failed",
        description: error.message || "Could not place bet",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: CreateMatchForm) => {
    const dbGame = dbGames?.find(g => g.name.toLowerCase() === data.game.toLowerCase());
    if (!dbGame) {
      toast({
        title: "Error",
        description: "Please select a valid game",
        variant: "destructive",
      });
      return;
    }
    
    createMatch.mutate({
      gameId: dbGame.id,
      wagerAmount: Math.round(Number(data.entryFee) * 100),
    }, {
      onSuccess: () => {
        setIsOpen(false);
        reset();
        setSelectedGameId("");
        toast({
          title: "Match Created",
          description: "Your 1v1 match is now open for opponents.",
        });
      },
      onError: (error: any) => {
        toast({
          title: "Error",
          description: error.message || "Failed to create match",
          variant: "destructive",
        });
      }
    });
  };

  const liveMatches = useMemo((): Match[] => 
    matches?.filter((m: Match) => m.format === '1v1' && m.status === 'in_progress') || [], 
    [matches]
  );

  const openMatches = useMemo((): Match[] => 
    matches?.filter((m: Match) => m.format === '1v1' && m.status === 'open') || [], 
    [matches]
  );

  const filteredMatches = useMemo((): Match[] => {
    if (selectedGameForBrowse) {
      return matches?.filter((m: Match) => 
        m.format === '1v1' && 
        m.game.toLowerCase() === selectedGameForBrowse.name.toLowerCase()
      ) || [];
    }
    return matches?.filter((m: Match) => 
      m.format === '1v1' && 
      m.game.toLowerCase().includes(search.toLowerCase())
    ) || [];
  }, [matches, selectedGameForBrowse, search]);

  const getMatchCountForGame = (gameName: string): number => {
    return matches?.filter((m: Match) => 
      m.format === '1v1' && 
      m.game.toLowerCase() === gameName.toLowerCase() &&
      (m.status === 'open' || m.status === 'in_progress')
    ).length || 0;
  };

  const handleGameClick = (game: GameConfig) => {
    setSelectedGameForBrowse(game);
    setSelectedGameId(game.id);
    setValue("game", game.name);
  };

  const handleBackToGames = () => {
    setSelectedGameForBrowse(null);
  };

  const handlePlaceBet = (match: Match, side: "player1" | "player2") => {
    if (!betAmount || parseFloat(betAmount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid bet amount",
        variant: "destructive",
      });
      return;
    }
    
    const playerId = side === "player1" ? match.player1?.id : match.player2?.id;
    if (!playerId) {
      toast({
        title: "Error",
        description: "Player not available for betting",
        variant: "destructive",
      });
      return;
    }
    
    placeBet.mutate({
      matchId: match.id,
      amount: Math.round(parseFloat(betAmount) * 100),
      predictedWinnerId: playerId
    });
  };

  if (selectedGameForBrowse) {
    const gameMatches = filteredMatches;
    const gameLiveMatches = gameMatches.filter(m => m.status === 'in_progress');
    const gameOpenMatches = gameMatches.filter(m => m.status === 'open');

    return (
      <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <Button 
          variant="ghost" 
          onClick={handleBackToGames}
          className="mb-6 text-muted-foreground"
          data-testid="button-back-to-games"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Games
        </Button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div className="flex items-center gap-4">
            <div 
              className="w-20 h-20 rounded-lg bg-cover bg-center border border-white/10"
              style={{ backgroundImage: `url(${selectedGameForBrowse.imageUrl})` }}
            />
            <div>
              <h1 className="text-3xl font-display font-bold text-white">{selectedGameForBrowse.name}</h1>
              <p className="text-muted-foreground">{selectedGameForBrowse.description}</p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                {selectedGameForBrowse.apiAvailable ? (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/50">
                    Auto Stats
                  </Badge>
                ) : (
                  <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/50">
                    Manual Verify
                  </Badge>
                )}
                {selectedGameForBrowse.platforms.map(p => (
                  <Badge key={p} variant="outline" className="text-xs">{p}</Badge>
                ))}
                <GameRulesDialog 
                  gameId={selectedGameForBrowse.id} 
                  gameName={selectedGameForBrowse.name}
                  trigger={
                    <Button variant="outline" size="sm" className="gap-1.5 ml-1" data-testid={`button-view-rules-${selectedGameForBrowse.id}`}>
                      <BookOpen className="w-3.5 h-3.5" />
                      Rules
                    </Button>
                  }
                />
              </div>
            </div>
          </div>
          
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="bg-primary text-black font-bold">
                <Plus className="w-5 h-5 mr-2" /> Make a Match
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/10 text-white">
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">Make a 1v1 Match</DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  Create a match for {selectedGameForBrowse.name}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-4">
                <input type="hidden" {...register("game")} value={selectedGameForBrowse.name} />
                
                <div className="space-y-2">
                  <Label htmlFor="entryFee">Entry Fee ($)</Label>
                  <Input 
                    id="entryFee" 
                    type="number" 
                    min="1" 
                    {...register("entryFee", { required: true })}
                    className="bg-background border-white/10"
                    data-testid="input-entry-fee"
                  />
                  <p className="text-xs text-muted-foreground">
                    Winner takes 90% of total pot (minus $0.50 platform fee)
                  </p>
                </div>

                <div className="pt-4">
                  <Button type="submit" className="w-full bg-primary text-black font-bold" disabled={createMatch.isPending} data-testid="button-post-match">
                    {createMatch.isPending ? "Creating..." : "Post Match"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="open" className="w-full">
          <TabsList className="bg-card/50 border border-white/10 mb-6">
            <TabsTrigger value="live" className="data-[state=active]:bg-red-500/20 data-[state=active]:text-red-400">
              <Radio className="w-4 h-4 mr-2" /> Live ({gameLiveMatches.length})
            </TabsTrigger>
            <TabsTrigger value="open" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <Swords className="w-4 h-4 mr-2" /> Open ({gameOpenMatches.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="live">
            {gameLiveMatches.length === 0 ? (
              <Card className="bg-card/50 border-white/10">
                <CardContent className="py-12 text-center">
                  <Radio className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Live Matches</h3>
                  <p className="text-muted-foreground">There are no live {selectedGameForBrowse.name} matches right now.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-primary" />
                  Place Wagers on Live Matches
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {gameLiveMatches.map((match) => (
                    <Card key={match.id} className="bg-card/50 border-white/10 overflow-hidden" data-testid={`live-match-${match.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <Badge className="bg-red-500/20 text-red-400 border-red-500/50">
                            <Radio className="w-3 h-3 mr-1 animate-pulse" /> LIVE
                          </Badge>
                          <span className="text-sm text-muted-foreground">${match.prizePool} Prize</span>
                        </div>
                        <div className="flex items-center justify-between gap-4 mb-4">
                          <div className="flex-1 text-center">
                            <p className="font-semibold">Player 1</p>
                            <Button 
                              size="sm" 
                              variant={selectedBetMatchId === match.id && selectedBetSide === "player1" ? "default" : "outline"}
                              className="mt-2 w-full"
                              onClick={() => {
                                setSelectedBetMatchId(match.id);
                                setSelectedBetSide("player1");
                              }}
                              data-testid={`bet-player1-${match.id}`}
                            >
                              Bet on P1
                            </Button>
                          </div>
                          <span className="text-2xl font-bold text-muted-foreground">VS</span>
                          <div className="flex-1 text-center">
                            <p className="font-semibold">Player 2</p>
                            <Button 
                              size="sm" 
                              variant={selectedBetMatchId === match.id && selectedBetSide === "player2" ? "default" : "outline"}
                              className="mt-2 w-full"
                              onClick={() => {
                                setSelectedBetMatchId(match.id);
                                setSelectedBetSide("player2");
                              }}
                              data-testid={`bet-player2-${match.id}`}
                            >
                              Bet on P2
                            </Button>
                          </div>
                        </div>
                        {selectedBetMatchId === match.id && (
                          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/10">
                            <Input
                              type="number"
                              min="1"
                              placeholder="Wager amount"
                              value={betAmount}
                              onChange={(e) => setBetAmount(e.target.value)}
                              className="flex-1 bg-background border-white/10"
                              data-testid={`input-bet-amount-${match.id}`}
                            />
                            <Button 
                              onClick={() => handlePlaceBet(match, selectedBetSide!)}
                              disabled={!selectedBetSide || placeBet.isPending}
                              className="bg-primary text-black"
                              data-testid={`button-place-bet-${match.id}`}
                            >
                              {placeBet.isPending ? "..." : "Place Bet"}
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="open">
            {gameOpenMatches.length === 0 ? (
              <Card className="bg-card/50 border-white/10">
                <CardContent className="py-12 text-center">
                  <Swords className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Open Matches</h3>
                  <p className="text-muted-foreground mb-4">Be the first to create a {selectedGameForBrowse.name} match!</p>
                  <Button onClick={() => setIsOpen(true)} className="bg-primary text-black">
                    <Plus className="w-4 h-4 mr-2" /> Make a Match
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {gameOpenMatches.map((match) => (
                  <MatchCard key={match.id} match={match} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-display font-bold text-white mb-2">1v1 Arena</h1>
          <p className="text-muted-foreground">Select a game to find matches or create your own.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="bg-primary text-black font-bold hover:bg-primary/90" data-testid="button-make-match">
              <Plus className="w-5 h-5 mr-2" /> Make a Match
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-white/10 text-white">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">Make a 1v1 Match</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Choose a game and set your entry fee
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-4">
              <div className="space-y-2">
                <Label htmlFor="game">Select Game</Label>
                <Select 
                  value={selectedGameId}
                  onValueChange={(value) => {
                    setSelectedGameId(value);
                    const game = gameConfigs?.find(g => g.id === value);
                    if (game) {
                      setValue("game", game.name);
                    }
                  }}
                >
                  <SelectTrigger className="w-full bg-background border-white/10" data-testid="select-game">
                    <SelectValue placeholder="Choose a game" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-white/10 max-h-64">
                    {gameConfigs?.map((game) => (
                      <SelectItem 
                        key={game.id} 
                        value={game.id}
                        className="cursor-pointer"
                        data-testid={`select-game-${game.id}`}
                      >
                        <div className="flex items-center gap-2">
                          <Gamepad2 className="w-4 h-4 text-primary" />
                          <span>{game.name}</span>
                          {game.apiAvailable ? (
                            <Badge variant="outline" className="text-xs bg-green-500/10 text-green-400 border-green-500/50 ml-2">
                              API
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs bg-yellow-500/10 text-yellow-400 border-yellow-500/50 ml-2">
                              Manual
                            </Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedGame && !selectedGame.apiAvailable && (
                  <p className="text-xs text-yellow-400 mt-1">
                    This game requires manual result submission
                  </p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="entryFee">Entry Fee ($)</Label>
                <Input 
                  id="entryFee" 
                  type="number" 
                  min="1" 
                  {...register("entryFee", { required: true })}
                  className="bg-background border-white/10"
                />
              </div>

              <div className="pt-4">
                <Button type="submit" className="w-full bg-primary text-black font-bold" disabled={createMatch.isPending}>
                  {createMatch.isPending ? "Creating..." : "Post Match"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {liveMatches.length > 0 && (
        <section className="mb-10">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <Radio className="w-6 h-6 text-red-500 animate-pulse" />
            Live Matches - Place Your Bets
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {liveMatches.slice(0, 6).map((match) => (
              <Card key={match.id} className="bg-gradient-to-br from-red-500/10 to-transparent border-red-500/30 overflow-hidden" data-testid={`live-match-card-${match.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <Badge className="bg-red-500/20 text-red-400 border-red-500/50">
                      <Radio className="w-3 h-3 mr-1 animate-pulse" /> LIVE
                    </Badge>
                    <span className="font-semibold text-primary">${match.prizePool}</span>
                  </div>
                  <p className="font-medium mb-3">{match.game}</p>
                  <div className="flex items-center justify-between gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setSelectedBetMatchId(match.id);
                        setSelectedBetSide("player1");
                      }}
                      data-testid={`quick-bet-p1-${match.id}`}
                    >
                      Bet P1
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setSelectedBetMatchId(match.id);
                        setSelectedBetSide("player2");
                      }}
                      data-testid={`quick-bet-p2-${match.id}`}
                    >
                      Bet P2
                    </Button>
                  </div>
                  {selectedBetMatchId === match.id && (
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/10">
                      <Input
                        type="number"
                        min="1"
                        placeholder="$"
                        value={betAmount}
                        onChange={(e) => setBetAmount(e.target.value)}
                        className="flex-1 bg-background border-white/10"
                      />
                      <Button 
                        size="sm"
                        onClick={() => handlePlaceBet(match, selectedBetSide!)}
                        disabled={!selectedBetSide || placeBet.isPending}
                        className="bg-primary text-black"
                      >
                        Bet
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section className="mb-8">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Gamepad2 className="w-6 h-6 text-primary" />
            Choose a Game
          </h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search games..." 
              className="pl-10 bg-card/50 border-white/10 w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="input-search-games"
            />
          </div>
        </div>
        
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
              <div key={i} className="aspect-[3/4] bg-card/50 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {gameConfigs?.filter(g => 
              g.name.toLowerCase().includes(search.toLowerCase())
            ).map((game) => {
              const matchCount = getMatchCountForGame(game.name);
              return (
                <button
                  key={game.id}
                  onClick={() => handleGameClick(game)}
                  className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-white/10 hover-elevate active-elevate-2 transition-all"
                  data-testid={`game-cover-${game.id}`}
                >
                  <div 
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${game.imageUrl})` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                  <div className="absolute inset-0 flex flex-col justify-end p-3">
                    <h3 className="font-bold text-white text-sm leading-tight">{game.name}</h3>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      {matchCount > 0 && (
                        <Badge className="bg-primary/20 text-primary border-primary/50 text-xs px-1.5">
                          {matchCount} {matchCount === 1 ? 'match' : 'matches'}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="absolute top-2 right-2">
                    {game.apiAvailable ? (
                      <Badge className="bg-green-500/80 text-white text-xs px-1.5 py-0.5">Auto</Badge>
                    ) : (
                      <Badge className="bg-yellow-500/80 text-white text-xs px-1.5 py-0.5">Manual</Badge>
                    )}
                  </div>
                  <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="bg-black/80 rounded-lg px-3 py-2 text-sm font-medium">
                      View Matches
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {openMatches.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <Swords className="w-6 h-6 text-primary" />
            Open Matches - Join Now
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {openMatches.slice(0, 8).map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
