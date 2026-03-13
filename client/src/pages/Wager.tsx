import { useMatches, Match } from "@/hooks/use-matches";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Gamepad2, Trophy, Swords, Radio, ArrowLeft, DollarSign, ExternalLink, Target, ChevronRight, Gift } from "lucide-react";
import { useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";

function getPlayerName(player?: { id: string; firstName?: string; lastName?: string } | null): string {
  if (!player) return "Unknown";
  if (player.firstName && player.lastName) return `${player.firstName} ${player.lastName}`;
  if (player.firstName) return player.firstName;
  return `Player ${player.id.slice(0, 6)}`;
}

interface GameConfig {
  id: string;
  name: string;
  category: string;
  platforms: string[];
  apiProvider: string | null;
  apiAvailable: boolean;
  imageUrl: string;
  description: string;
}

interface Tournament {
  id: number;
  name: string;
  game: { id: number; name: string; imageUrl?: string };
  prizePool: number;
  entryFee: number;
  startTime: string;
  participantCount: number;
  maxPlayers: number;
  status: string;
}

export default function Wager() {
  const { data: matches, isLoading: matchesLoading } = useMatches();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [selectedGame, setSelectedGame] = useState<GameConfig | null>(null);
  const [betAmount, setBetAmount] = useState("");
  const [selectedBetMatchId, setSelectedBetMatchId] = useState<number | null>(null);
  const [selectedBetSide, setSelectedBetSide] = useState<"player1" | "player2" | null>(null);
  const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(null);
  const [tournamentBetAmount, setTournamentBetAmount] = useState("");

  const { data: gameConfigs, isLoading: gamesLoading } = useQuery<GameConfig[]>({
    queryKey: ["/api/game-config"]
  });

  const { data: tournaments } = useQuery<Tournament[]>({
    queryKey: ["/api/tournaments"]
  });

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
        title: "Wager Placed",
        description: "Your wager has been placed successfully! $0.50 fee will be deducted from winnings.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Wager Failed",
        description: error.message || "Could not place wager",
        variant: "destructive",
      });
    }
  });

  const placeTournamentBet = useMutation({
    mutationFn: async ({ tournamentId, amount, predictedWinnerId }: { tournamentId: number; amount: number; predictedWinnerId: number }) => {
      return apiRequest("POST", "/api/tournament-bets", { tournamentId, amount, predictedWinnerId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
      setTournamentBetAmount("");
      setSelectedTournamentId(null);
      toast({
        title: "Tournament Wager Placed",
        description: "Your tournament wager has been placed! $0.50 fee will be deducted from winnings.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Wager Failed",
        description: error.message || "Could not place tournament wager",
        variant: "destructive",
      });
    }
  });

  const filteredGames = useMemo(() => {
    if (!gameConfigs) return [];
    return gameConfigs.filter(g => 
      g.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [gameConfigs, search]);

  const gameMatches = useMemo((): Match[] => {
    if (!selectedGame || !matches) return [];
    return matches.filter((m: Match) => 
      m.game.toLowerCase() === selectedGame.name.toLowerCase()
    );
  }, [matches, selectedGame]);

  const liveMatches = useMemo(() => 
    gameMatches.filter(m => m.status === 'in_progress'), 
    [gameMatches]
  );

  const openMatches = useMemo(() => 
    gameMatches.filter(m => m.status === 'open'), 
    [gameMatches]
  );

  const gameTournaments = useMemo(() => {
    if (!selectedGame || !tournaments) return [];
    return tournaments.filter(t => 
      t.game?.name?.toLowerCase() === selectedGame.name.toLowerCase() &&
      (t.status === 'upcoming' || t.status === 'registration_open' || t.status === 'in_progress' || t.status === 'active')
    );
  }, [tournaments, selectedGame]);

  const getMatchCountForGame = (gameName: string): number => {
    return matches?.filter((m: Match) => 
      m.game.toLowerCase() === gameName.toLowerCase() &&
      (m.status === 'open' || m.status === 'in_progress')
    ).length || 0;
  };

  const handlePlaceBet = (match: Match, side: "player1" | "player2") => {
    const amount = parseFloat(betAmount);
    if (!amount || amount < 1) {
      toast({
        title: "Invalid Amount",
        description: "Minimum wager is $1.00",
        variant: "destructive",
      });
      return;
    }
    
    const playerId = side === "player1" ? match.player1?.id : match.player2?.id;
    if (!playerId) {
      toast({
        title: "Error",
        description: "Player not available for wagering",
        variant: "destructive",
      });
      return;
    }
    
    placeBet.mutate({
      matchId: match.id,
      amount: Math.round(amount * 100),
      predictedWinnerId: playerId
    });
  };

  const handleGameClick = (game: GameConfig) => {
    setSelectedGame(game);
  };

  const handleBackToGames = () => {
    setSelectedGame(null);
    setBetAmount("");
    setSelectedBetMatchId(null);
    setSelectedBetSide(null);
  };

  if (selectedGame) {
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
              style={{ backgroundImage: `url(${selectedGame.imageUrl})` }}
            />
            <div>
              <h1 className="text-3xl font-display font-bold text-white">{selectedGame.name}</h1>
              <p className="text-muted-foreground">{selectedGame.description}</p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <Badge className="bg-accent/20 text-accent border-accent/50">
                  <DollarSign className="w-3 h-3 mr-1" /> Wager Zone
                </Badge>
                <Badge variant="outline" className="text-muted-foreground">
                  {getMatchCountForGame(selectedGame.name)} Active
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6 p-4 rounded-lg bg-accent/10 border border-accent/30">
          <div className="flex items-start gap-3">
            <DollarSign className="w-5 h-5 text-accent mt-0.5" />
            <div>
              <p className="font-semibold text-white">Wager Rules</p>
              <p className="text-sm text-muted-foreground">
                Minimum wager: $1.00. A $0.50 platform fee is only charged to winners.
                Place your wager on who you think will win!
              </p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="live" className="space-y-6">
          <TabsList className="bg-card/50 border border-white/10">
            <TabsTrigger value="live" className="data-[state=active]:bg-red-500/20 data-[state=active]:text-red-400">
              <Radio className="w-4 h-4 mr-2" /> Live ({liveMatches.length})
            </TabsTrigger>
            <TabsTrigger value="open" className="data-[state=active]:bg-primary/20 data-[state=active]:text-primary">
              <Swords className="w-4 h-4 mr-2" /> 1v1 Matches ({openMatches.length})
            </TabsTrigger>
            <TabsTrigger value="tournaments" className="data-[state=active]:bg-accent/20 data-[state=active]:text-accent">
              <Trophy className="w-4 h-4 mr-2" /> Tournaments ({gameTournaments.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="live">
            {liveMatches.length === 0 ? (
              <Card className="bg-card/50 border-white/10">
                <CardContent className="py-12 text-center">
                  <Radio className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Live Matches</h3>
                  <p className="text-muted-foreground">Check back soon for live {selectedGame.name} matches to wager on!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <span className="text-red-400 font-semibold">LIVE - Real-time Wagering</span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {liveMatches.map((match) => (
                    <Card key={match.id} className="bg-card/50 border-red-500/30 hover-elevate">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-4">
                          <Badge className="bg-red-500/20 text-red-400 border-red-500/50">
                            <Radio className="w-3 h-3 mr-1 animate-pulse" /> LIVE
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            Prize: ${(match.prizePool / 100).toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex-1 text-center">
                            <p className="font-semibold text-white">{getPlayerName(match.player1)}</p>
                            <Button 
                              size="sm" 
                              variant={selectedBetMatchId === match.id && selectedBetSide === "player1" ? "default" : "outline"}
                              className="mt-2 w-full"
                              onClick={() => {
                                setSelectedBetMatchId(match.id);
                                setSelectedBetSide("player1");
                              }}
                              data-testid={`wager-player1-${match.id}`}
                            >
                              Wager on P1
                            </Button>
                          </div>
                          <span className="text-2xl font-bold text-muted-foreground">VS</span>
                          <div className="flex-1 text-center">
                            <p className="font-semibold text-white">{getPlayerName(match.player2)}</p>
                            <Button 
                              size="sm" 
                              variant={selectedBetMatchId === match.id && selectedBetSide === "player2" ? "default" : "outline"}
                              className="mt-2 w-full"
                              onClick={() => {
                                setSelectedBetMatchId(match.id);
                                setSelectedBetSide("player2");
                              }}
                              data-testid={`wager-player2-${match.id}`}
                            >
                              Wager on P2
                            </Button>
                          </div>
                        </div>
                        {selectedBetMatchId === match.id && (
                          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/10">
                            <div className="relative flex-1">
                              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input
                                type="number"
                                min="1"
                                step="0.01"
                                placeholder="Min $1.00"
                                value={betAmount}
                                onChange={(e) => setBetAmount(e.target.value)}
                                className="pl-8 bg-background border-white/10"
                                data-testid={`input-wager-amount-${match.id}`}
                              />
                            </div>
                            <Button 
                              onClick={() => handlePlaceBet(match, selectedBetSide!)}
                              disabled={!selectedBetSide || placeBet.isPending}
                              className="bg-accent text-white"
                              data-testid={`button-place-wager-${match.id}`}
                            >
                              {placeBet.isPending ? "..." : "Place Wager"}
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
            {openMatches.length === 0 ? (
              <Card className="bg-card/50 border-white/10">
                <CardContent className="py-12 text-center">
                  <Swords className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Open 1v1 Matches</h3>
                  <p className="text-muted-foreground">No {selectedGame.name} matches available for wagering right now.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {openMatches.map((match) => (
                  <Card key={match.id} className="bg-card/50 border-white/10 hover-elevate">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                        <Badge variant="outline" className="text-primary border-primary/50">
                          Open Match
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          Entry: ${(match.entryFee / 100).toFixed(2)}
                        </span>
                      </div>
                      <div className="text-center mb-4">
                        <p className="font-semibold text-white mb-1">
                          {getPlayerName(match.player1)} is looking for an opponent
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Prize Pool: ${(match.prizePool / 100).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant={selectedBetMatchId === match.id && selectedBetSide === "player1" ? "default" : "outline"}
                          className="flex-1"
                          onClick={() => {
                            setSelectedBetMatchId(match.id);
                            setSelectedBetSide("player1");
                          }}
                          data-testid={`wager-host-${match.id}`}
                        >
                          Wager on Host
                        </Button>
                        <Button 
                          size="sm" 
                          variant={selectedBetMatchId === match.id && selectedBetSide === "player2" ? "default" : "outline"}
                          className="flex-1"
                          onClick={() => {
                            setSelectedBetMatchId(match.id);
                            setSelectedBetSide("player2");
                          }}
                          data-testid={`wager-challenger-${match.id}`}
                        >
                          Against Host
                        </Button>
                      </div>
                      {selectedBetMatchId === match.id && (
                        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/10">
                          <div className="relative flex-1">
                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                              type="number"
                              min="1"
                              step="0.01"
                              placeholder="Min $1.00"
                              value={betAmount}
                              onChange={(e) => setBetAmount(e.target.value)}
                              className="pl-8 bg-background border-white/10"
                            />
                          </div>
                          <Button 
                            size="sm"
                            onClick={() => handlePlaceBet(match, selectedBetSide!)}
                            disabled={!selectedBetSide || placeBet.isPending}
                            className="bg-accent text-white"
                          >
                            Wager
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="tournaments">
            {gameTournaments.length === 0 ? (
              <Card className="bg-card/50 border-white/10">
                <CardContent className="py-12 text-center">
                  <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Upcoming Tournaments</h3>
                  <p className="text-muted-foreground">No {selectedGame.name} tournaments available for wagering right now.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {gameTournaments.map((tournament) => (
                  <Card key={tournament.id} className="bg-card/50 border-accent/30 hover-elevate">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <CardTitle className="text-lg">{tournament.name}</CardTitle>
                        <Badge className={
                          tournament.status === 'in_progress' 
                            ? "bg-red-500/20 text-red-400 border-red-500/50"
                            : "bg-accent/20 text-accent border-accent/50"
                        }>
                          {tournament.status === 'in_progress' ? 'LIVE' : 'Upcoming'}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Prize Pool</p>
                          <p className="font-semibold text-accent">${(tournament.prizePool / 100).toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Entry Fee</p>
                          <p className="font-semibold">${(tournament.entryFee / 100).toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Participants</p>
                          <p className="font-semibold">{tournament.participantCount}/{tournament.maxPlayers}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Start Time</p>
                          <p className="font-semibold text-sm">
                            {new Date(tournament.startTime).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        className="w-full border-accent/50 text-accent"
                        onClick={() => setSelectedTournamentId(
                          selectedTournamentId === tournament.id ? null : tournament.id
                        )}
                        data-testid={`wager-tournament-${tournament.id}`}
                      >
                        <Trophy className="w-4 h-4 mr-2" />
                        Wager on Winner
                      </Button>
                      {selectedTournamentId === tournament.id && (
                        <div className="mt-3 pt-3 border-t border-white/10 space-y-3">
                          <p className="text-sm text-muted-foreground">
                            Select a participant to wager on (feature coming soon)
                          </p>
                          <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                              <Input
                                type="number"
                                min="1"
                                step="0.01"
                                placeholder="Min $1.00"
                                value={tournamentBetAmount}
                                onChange={(e) => setTournamentBetAmount(e.target.value)}
                                className="pl-8 bg-background border-white/10"
                              />
                            </div>
                            <Button 
                              disabled
                              className="bg-accent/50 text-white"
                            >
                              Coming Soon
                            </Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-4xl font-display font-bold text-white mb-2">
            Wager Zone
          </h1>
          <p className="text-muted-foreground">
            Place wagers on 1v1 matches and tournaments. Minimum $1, fee only on winnings.
          </p>
        </div>
      </div>

      <div className="mb-6 p-4 rounded-lg bg-gradient-to-r from-accent/20 to-primary/20 border border-accent/30">
        <div className="flex items-start gap-3">
          <DollarSign className="w-6 h-6 text-accent mt-0.5" />
          <div>
            <p className="font-semibold text-white">How Wagering Works</p>
            <ul className="text-sm text-muted-foreground mt-1 space-y-1">
              <li>Minimum wager: $1.00 (no maximum)</li>
              <li>$0.50 platform fee is only charged to winners</li>
              <li>Wager on live matches, open 1v1s, or upcoming tournaments</li>
              <li>Winnings are automatically added to your wallet</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <Link href="/tournaments" data-testid="link-wager-to-tournaments">
          <div className="group flex items-center gap-4 p-5 bg-card/50 border border-primary/30 rounded-xl hover:border-primary/60 hover:bg-card/80 transition-all cursor-pointer hover-elevate">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <Trophy className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold">Tournaments</p>
              <p className="text-xs text-muted-foreground mt-0.5">Repeat.gg free events · GamerSaloon brackets</p>
              <div className="flex gap-2 mt-2 flex-wrap">
                <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">Repeat.gg</Badge>
                <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-xs">GamerSaloon</Badge>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-primary group-hover:translate-x-1 transition-transform flex-shrink-0" />
          </div>
        </Link>

        <Link href="/challenges" data-testid="link-wager-to-h2h">
          <div className="group flex items-center gap-4 p-5 bg-card/50 border border-secondary/30 rounded-xl hover:border-secondary/60 hover:bg-card/80 transition-all cursor-pointer hover-elevate">
            <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0">
              <Swords className="w-6 h-6 text-secondary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold">H2H & Solo Bets</p>
              <p className="text-xs text-muted-foreground mt-0.5">Head-to-head wagers · Prop bets on Players Lounge</p>
              <div className="flex gap-2 mt-2 flex-wrap">
                <Badge className="bg-secondary/20 text-secondary border-secondary/30 text-xs">H2H Matches</Badge>
                <Badge className="bg-primary/20 text-primary border-primary/30 text-xs">Solo Bets</Badge>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-secondary group-hover:translate-x-1 transition-transform flex-shrink-0" />
          </div>
        </Link>
      </div>

      <section className="mb-8">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Gamepad2 className="w-6 h-6 text-accent" />
            Choose a Game to Wager
          </h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search games..." 
              className="pl-10 bg-card/50 border-white/10 w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="input-search-wager-games"
            />
          </div>
        </div>
        
        {gamesLoading || matchesLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
              <div key={i} className="aspect-[3/4] bg-card/50 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredGames.map((game) => {
              const matchCount = getMatchCountForGame(game.name);
              return (
                <div
                  key={game.id}
                  className="group relative aspect-[3/4] rounded-xl overflow-visible cursor-pointer hover-elevate active-elevate-2"
                  onClick={() => handleGameClick(game)}
                  data-testid={`wager-game-card-${game.id}`}
                >
                  <div 
                    className="absolute inset-0 bg-cover bg-center rounded-xl"
                    style={{ backgroundImage: `url(${game.imageUrl})` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent rounded-xl" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <h3 className="font-bold text-white text-sm mb-1 line-clamp-2">{game.name}</h3>
                    <div className="flex items-center gap-1 flex-wrap">
                      {matchCount > 0 && (
                        <Badge className="bg-accent/20 text-accent border-accent/50 text-xs">
                          {matchCount} Active
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-xs text-muted-foreground">
                        {game.category}
                      </Badge>
                    </div>
                  </div>
                  {matchCount > 0 && (
                    <div className="absolute top-2 right-2">
                      <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
