import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Target, Trophy, Clock, Users, DollarSign, TrendingUp } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import type { Challenge, ChallengeEntry } from "@shared/schema";

const METRIC_LABELS: Record<string, string> = {
  kills: "Most Kills",
  xp: "Highest XP",
  points: "Most Points",
  score: "High Score"
};

export default function Challenges() {
  const { toast } = useToast();
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [scoreInput, setScoreInput] = useState("");
  const [proofUrl, setProofUrl] = useState("");

  const { data: challenges, isLoading } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges"]
  });

  const joinChallenge = useMutation({
    mutationFn: async (challengeId: number) => {
      return apiRequest("POST", `/api/challenges/${challengeId}/join`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      toast({
        title: "Joined Challenge",
        description: "Good luck! Submit your best score before the deadline."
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      setScoreInput("");
      setProofUrl("");
      setSelectedChallenge(null);
      toast({
        title: "Score Submitted",
        description: "Your score has been recorded."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to submit",
        description: error.message || "Could not submit score",
        variant: "destructive"
      });
    }
  });

  const upcomingChallenges = challenges?.filter(c => c.status === "upcoming") || [];
  const activeChallenges = challenges?.filter(c => c.status === "active") || [];
  const completedChallenges = challenges?.filter(c => c.status === "completed") || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "upcoming":
        return <Badge variant="outline" className="border-blue-500 text-blue-500">Upcoming</Badge>;
      case "active":
        return <Badge className="bg-green-500/20 text-green-400 border-green-500">Live</Badge>;
      case "completed":
        return <Badge variant="secondary">Completed</Badge>;
      default:
        return null;
    }
  };

  const ChallengeCard = ({ challenge }: { challenge: Challenge }) => (
    <Card className="bg-card/50 border-white/10 hover-elevate">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg font-semibold">{challenge.name}</CardTitle>
          {getStatusBadge(challenge.status)}
        </div>
        <p className="text-sm text-muted-foreground">{challenge.gameId}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5">
            <Target className="w-4 h-4 text-primary" />
            <span>{METRIC_LABELS[challenge.metric] || challenge.metric}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <DollarSign className="w-4 h-4 text-green-400" />
            <span>${((challenge.entryFee || 0) / 100).toFixed(2)} entry</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-yellow-500" />
            <span>${((challenge.prizePool || 0) / 100).toFixed(2)} prize</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="w-3.5 h-3.5" />
          <span>
            {format(new Date(challenge.startTime), "MMM d, h:mm a")} - {format(new Date(challenge.endTime), "MMM d, h:mm a")}
          </span>
        </div>

        {challenge.description && (
          <p className="text-sm text-muted-foreground">{challenge.description}</p>
        )}

        <div className="flex gap-2 pt-2">
          {challenge.status === "upcoming" || challenge.status === "active" ? (
            <Button 
              onClick={() => joinChallenge.mutate(challenge.id)}
              disabled={joinChallenge.isPending}
              className="flex-1"
              data-testid={`button-join-challenge-${challenge.id}`}
            >
              Join (${((challenge.entryFee + 50) / 100).toFixed(2)})
            </Button>
          ) : null}
          
          {challenge.status === "active" && (
            <Dialog>
              <DialogTrigger asChild>
                <Button 
                  variant="outline" 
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
                    <Label>Proof URL (Screenshot/Clip)</Label>
                    <Input
                      type="url"
                      value={proofUrl}
                      onChange={(e) => setProofUrl(e.target.value)}
                      placeholder="https://..."
                      className="bg-background border-white/10"
                      data-testid="input-proof-url"
                    />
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

  if (isLoading) {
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

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold text-white mb-2">Solo Challenges</h1>
        <p className="text-muted-foreground">
          Compete for the highest score. Entry fees fund the prize pool. Top performers win!
        </p>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="bg-white/5">
          <TabsTrigger value="active" data-testid="tab-active-challenges">
            Active ({activeChallenges.length})
          </TabsTrigger>
          <TabsTrigger value="upcoming" data-testid="tab-upcoming-challenges">
            Upcoming ({upcomingChallenges.length})
          </TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed-challenges">
            Completed ({completedChallenges.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          {activeChallenges.length === 0 ? (
            <Card className="bg-card/50 border-white/10 p-8 text-center">
              <Target className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No active challenges right now. Check back soon!</p>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {activeChallenges.map(challenge => (
                <ChallengeCard key={challenge.id} challenge={challenge} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="upcoming">
          {upcomingChallenges.length === 0 ? (
            <Card className="bg-card/50 border-white/10 p-8 text-center">
              <Clock className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No upcoming challenges scheduled.</p>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {upcomingChallenges.map(challenge => (
                <ChallengeCard key={challenge.id} challenge={challenge} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed">
          {completedChallenges.length === 0 ? (
            <Card className="bg-card/50 border-white/10 p-8 text-center">
              <Trophy className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No completed challenges yet.</p>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {completedChallenges.map(challenge => (
                <ChallengeCard key={challenge.id} challenge={challenge} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
