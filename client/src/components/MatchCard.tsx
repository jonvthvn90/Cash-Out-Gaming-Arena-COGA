import { Match, useJoinMatch } from "@/hooks/use-matches";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Clock, Trophy, Gamepad2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

interface MatchCardProps {
  match: Match;
}

export function MatchCard({ match }: MatchCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const joinMatch = useJoinMatch();

  const handleJoin = () => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "You need to be logged in to join matches.",
        variant: "destructive",
      });
      return;
    }
    
    joinMatch.mutate(match.id, {
      onSuccess: () => {
        toast({
          title: "Joined Match!",
          description: `You have successfully joined the ${match.game} match.`,
        });
      },
    });
  };

  return (
    <Card className="glass-card hover:border-primary/50 transition-all duration-300 group relative overflow-hidden">
      {/* Decorative gradient blob */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl group-hover:bg-primary/30 transition-all" />
      
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <Badge variant="outline" className="font-mono text-xs uppercase tracking-wider bg-black/50 backdrop-blur">
          {match.format}
        </Badge>
        <span className={`flex h-2 w-2 rounded-full ${match.status === 'live' ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`} />
      </CardHeader>
      
      <CardContent>
        <div className="flex items-center gap-2 mb-4">
          <Gamepad2 className="w-5 h-5 text-primary" />
          <h3 className="font-display font-bold text-lg text-white group-hover:text-primary transition-colors">
            {match.game}
          </h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-black/20 rounded-lg p-3 border border-white/5">
            <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Entry</p>
            <p className="text-xl font-mono font-bold text-white">${match.entryFee}</p>
          </div>
          <div className="bg-primary/10 rounded-lg p-3 border border-primary/20">
            <p className="text-xs text-primary uppercase font-bold mb-1 flex items-center gap-1">
              <Trophy className="w-3 h-3" /> Prize
            </p>
            <p className="text-xl font-mono font-bold text-primary">${match.prizePool}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground font-mono">
          <div className="flex items-center gap-1">
            <Users className="w-3 h-3" />
            {match.players}/{match.maxPlayers}
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDistanceToNow(new Date(match.startTime), { addSuffix: true })}
          </div>
        </div>
      </CardContent>
      
      <CardFooter>
        <Button 
          className="w-full bg-white/5 hover:bg-primary hover:text-black font-bold border border-white/10 hover:border-primary transition-all duration-300"
          onClick={handleJoin}
          disabled={joinMatch.isPending || match.players >= match.maxPlayers}
        >
          {joinMatch.isPending ? "Joining..." : match.players >= match.maxPlayers ? "Full" : "Join Match"}
        </Button>
      </CardFooter>
    </Card>
  );
}
