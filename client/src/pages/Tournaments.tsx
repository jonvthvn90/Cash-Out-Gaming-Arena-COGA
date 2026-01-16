import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Trophy, Clock, Users, DollarSign, Gamepad2, Zap, 
  Crosshair, Swords, Target, Car, Monitor, Calendar, 
  Play, CheckCircle, Loader2, BookOpen
} from "lucide-react";
import { GameRulesDialog } from "@/components/GameRulesDialog";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import type { Tournament } from "@shared/schema";

interface TournamentWithGame extends Tournament {
  game?: {
    id: number;
    name: string;
    imageUrl: string;
  };
  participantCount?: number;
  isJoined?: boolean;
  prizePoolBase?: number;
  prizePoolCurrent?: number;
  prizePoolCap?: number;
  entryContribution?: number;
  joinCutoffMinutes?: number;
  minPlayers?: number;
}

const CATEGORY_INFO: Record<string, { label: string; icon: any; color: string }> = {
  sports: { label: "Sports", icon: Trophy, color: "bg-green-500/20 text-green-400" },
  fighting: { label: "Fighting", icon: Swords, color: "bg-red-500/20 text-red-400" },
  battle_royale: { label: "Battle Royale", icon: Target, color: "bg-orange-500/20 text-orange-400" },
  tactical_shooter: { label: "Tactical Shooter", icon: Crosshair, color: "bg-blue-500/20 text-blue-400" },
  moba: { label: "MOBA", icon: Monitor, color: "bg-purple-500/20 text-purple-400" },
  racing: { label: "Racing", icon: Car, color: "bg-yellow-500/20 text-yellow-400" },
  other: { label: "Other", icon: Gamepad2, color: "bg-gray-500/20 text-gray-400" }
};

const STATUS_INFO: Record<string, { label: string; color: string }> = {
  upcoming: { label: "Upcoming", color: "bg-blue-500/20 text-blue-400" },
  active: { label: "Live", color: "bg-green-500/20 text-green-400" },
  completed: { label: "Completed", color: "bg-gray-500/20 text-gray-400" }
};

function TournamentCard({ tournament, onJoin, isJoining }: { 
  tournament: TournamentWithGame; 
  onJoin: (id: number) => void;
  isJoining: boolean;
}) {
  const startTime = new Date(tournament.startTime);
  const now = new Date();
  const isStartingSoon = startTime.getTime() - now.getTime() < 30 * 60 * 1000;
  const hasStarted = startTime <= now;
  const categoryInfo = CATEGORY_INFO[tournament.category || 'other'] || CATEGORY_INFO.other;
  const statusInfo = STATUS_INFO[tournament.status] || STATUS_INFO.upcoming;
  const CategoryIcon = categoryInfo.icon;
  
  const entryFee = tournament.entryFee || 250;
  const entryFeeFormatted = `$${(entryFee / 100).toFixed(2)}`;
  
  const participantCount = tournament.participantCount || 0;
  const maxPlayers = tournament.maxPlayers || 100;
  const minPlayers = tournament.minPlayers || 2;
  const spotsLeft = maxPlayers - participantCount;
  
  const prizePoolCurrent = (tournament.prizePoolCurrent || tournament.prizePool || 500) / 100;
  const prizePoolCap = (tournament.prizePoolCap || 8000) / 100;
  const prizePoolProgress = (prizePoolCurrent / prizePoolCap) * 100;
  
  const joinCutoffMinutes = tournament.joinCutoffMinutes || 60;
  const joinDeadline = new Date(startTime.getTime() + joinCutoffMinutes * 60 * 1000);
  const canStillJoin = now < joinDeadline;

  return (
    <Card className="bg-card/50 border-white/10 overflow-hidden group hover-elevate">
      <div className="relative h-32 overflow-hidden">
        <img 
          src={tournament.imageUrl || tournament.game?.imageUrl || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800'} 
          alt={tournament.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="absolute top-2 left-2 flex gap-2">
          <Badge className={categoryInfo.color}>
            <CategoryIcon className="w-3 h-3 mr-1" />
            {categoryInfo.label}
          </Badge>
          <Badge className={statusInfo.color}>
            {tournament.status === 'active' && <span className="w-2 h-2 bg-green-400 rounded-full mr-1 animate-pulse" />}
            {statusInfo.label}
          </Badge>
        </div>
        <div className="absolute bottom-2 left-2 right-2">
          <h3 className="text-white font-bold truncate">{tournament.name}</h3>
          <p className="text-white/70 text-sm">{tournament.game?.name || 'Unknown Game'}</p>
        </div>
      </div>
      
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>{startTime.toLocaleString('en-US', { 
              month: 'short', 
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              hour12: true 
            })}</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>{participantCount}/{maxPlayers}</span>
          </div>
        </div>
        
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Prize Pool (grows to ${prizePoolCap})</p>
              <p className="text-lg font-bold text-primary">${prizePoolCurrent.toFixed(2)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Entry Fee</p>
              <p className="text-lg font-bold text-white">{entryFeeFormatted}</p>
            </div>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1.5">
            <div 
              className="bg-primary h-1.5 rounded-full transition-all duration-300" 
              style={{ width: `${Math.min(prizePoolProgress, 100)}%` }}
            />
          </div>
        </div>
        
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>Min {minPlayers} players</span>
            <span>|</span>
            <span>Join by {joinDeadline.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</span>
          </div>
          <GameRulesDialog 
            gameId={tournament.game?.name?.toLowerCase().replace(/\s+/g, '') || 'unknown'}
            gameName={tournament.game?.name || 'Unknown Game'}
            trigger={
              <Button variant="ghost" size="sm" className="h-6 px-2 gap-1 text-xs" data-testid={`button-rules-tournament-${tournament.id}`}>
                <BookOpen className="w-3 h-3" />
                Rules
              </Button>
            }
          />
        </div>
        
        {isStartingSoon && tournament.status === 'upcoming' && (
          <div className="flex items-center gap-2 text-yellow-400 text-sm">
            <Zap className="w-4 h-4" />
            <span>Starting soon!</span>
          </div>
        )}
      </CardContent>
      
      <CardFooter className="p-4 pt-0">
        {tournament.isJoined ? (
          <Button variant="outline" className="w-full" disabled>
            <CheckCircle className="w-4 h-4 mr-2" />
            Joined
          </Button>
        ) : !canStillJoin ? (
          <Button variant="ghost" className="w-full" disabled>
            Registration Closed
          </Button>
        ) : spotsLeft > 0 && (tournament.status === 'upcoming' || tournament.status === 'active') ? (
          <Button 
            className="w-full" 
            onClick={() => onJoin(tournament.id)}
            disabled={isJoining}
            data-testid={`button-join-tournament-${tournament.id}`}
          >
            {isJoining ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Play className="w-4 h-4 mr-2" />
            )}
            Join Tournament
          </Button>
        ) : spotsLeft <= 0 ? (
          <Button variant="ghost" className="w-full" disabled>
            Tournament Full
          </Button>
        ) : (
          <Button variant="secondary" className="w-full" disabled>
            <Zap className="w-4 h-4 mr-2" />
            Completed
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

export default function Tournaments() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("upcoming");
  const [joiningId, setJoiningId] = useState<number | null>(null);

  const { data: tournaments, isLoading } = useQuery<TournamentWithGame[]>({
    queryKey: ["/api/tournaments"],
  });

  const { data: userProfile } = useQuery<any>({
    queryKey: ["/api/user/profile"],
    enabled: !!user,
  });

  const joinMutation = useMutation({
    mutationFn: async (tournamentId: number) => {
      setJoiningId(tournamentId);
      return apiRequest("POST", `/api/tournaments/${tournamentId}/join`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
      toast({
        title: "Joined Tournament",
        description: "Good luck! Get ready to compete.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to join",
        description: error.message || "Could not join tournament",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setJoiningId(null);
    },
  });

  const filteredTournaments = tournaments?.filter(t => {
    if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;
    if (selectedStatus !== 'all' && t.status !== selectedStatus) return false;
    return true;
  }).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()) || [];

  const categories = ['all', ...Object.keys(CATEGORY_INFO)];

  const upcomingCount = tournaments?.filter(t => t.status === 'upcoming').length || 0;
  const activeCount = tournaments?.filter(t => t.status === 'active').length || 0;

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center p-3 bg-secondary/20 rounded-full mb-6 ring-1 ring-secondary/50">
          <Trophy className="w-8 h-8 text-secondary" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-display font-black text-white mb-4 uppercase tracking-tight">
          Tournaments
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Hourly 1v1 tournaments across all games. Join, compete, and win cash prizes.
        </p>
        
        {userProfile && (
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-card/50 rounded-lg border border-white/10">
            <DollarSign className="w-4 h-4 text-primary" />
            <span className="text-white font-medium">Balance: ${((userProfile.balance || 0) / 100).toFixed(2)}</span>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1">
          <Tabs value={selectedStatus} onValueChange={setSelectedStatus}>
            <TabsList className="bg-card border border-white/10">
              <TabsTrigger value="upcoming" data-testid="tab-upcoming">
                <Calendar className="w-4 h-4 mr-2" />
                Upcoming ({upcomingCount})
              </TabsTrigger>
              <TabsTrigger value="active" data-testid="tab-active">
                <Zap className="w-4 h-4 mr-2" />
                Live ({activeCount})
              </TabsTrigger>
              <TabsTrigger value="all" data-testid="tab-all">
                All
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full sm:w-[200px] bg-card border-white/10" data-testid="select-category">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {Object.entries(CATEGORY_INFO).map(([key, info]) => (
              <SelectItem key={key} value={key}>
                <div className="flex items-center gap-2">
                  <info.icon className="w-4 h-4" />
                  {info.label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="bg-card/50 border-white/10 animate-pulse">
              <div className="h-32 bg-white/5" />
              <CardContent className="p-4 space-y-3">
                <div className="h-4 bg-white/10 rounded w-3/4" />
                <div className="h-4 bg-white/10 rounded w-1/2" />
                <div className="h-8 bg-white/10 rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredTournaments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTournaments.map((tournament) => (
            <TournamentCard 
              key={tournament.id} 
              tournament={tournament}
              onJoin={(id) => joinMutation.mutate(id)}
              isJoining={joiningId === tournament.id}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card/30 rounded-2xl border border-dashed border-white/10">
          <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
          <p className="text-muted-foreground mb-2">No tournaments match your filters.</p>
          <p className="text-sm text-muted-foreground">Try changing the category or status filter above.</p>
        </div>
      )}

      <div className="mt-12 bg-card/30 rounded-xl p-6 border border-white/10">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Gamepad2 className="w-5 h-5 text-primary" />
          How Tournaments Work
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center font-bold">1</div>
              <h3 className="font-semibold">Join a Tournament</h3>
            </div>
            <p className="text-sm text-muted-foreground pl-10">
              Pay the entry fee + $0.50 platform fee to secure your spot. Prize pools grow with each participant.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center font-bold">2</div>
              <h3 className="font-semibold">Compete</h3>
            </div>
            <p className="text-sm text-muted-foreground pl-10">
              When the tournament starts, play your match. Link your Twitch stream for live viewing.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center font-bold">3</div>
              <h3 className="font-semibold">Win Prizes</h3>
            </div>
            <p className="text-sm text-muted-foreground pl-10">
              Winners take home the full prize pool. Winnings are added directly to your wallet.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
