import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Target, Trophy, DollarSign, TrendingUp, CheckCircle, Circle, Gamepad2, Award } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Challenge, ChallengeEntry } from "@shared/schema";

const METRIC_LABELS: Record<string, string> = {
  kills: "Kills",
  xp: "XP",
  points: "Points",
  score: "Score"
};

const TIER_PRIZES = [5, 10, 20, 50]; // dollars
const TIER_LABELS = ["Tier 1", "Tier 2", "Tier 3", "Tier 4"];

export default function Challenges() {
  const { toast } = useToast();
  const [scoreInput, setScoreInput] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);

  const { data: challenges, isLoading } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges"]
  });

  const { data: userProfile } = useQuery<any>({
    queryKey: ["/api/user/profile"]
  });

  const joinChallenge = useMutation({
    mutationFn: async (challengeId: number) => {
      return apiRequest("POST", `/api/challenges/${challengeId}/join`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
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
  const inactiveChallenges = challenges?.filter(c => c.status === "inactive") || [];

  const TierProgress = ({ challenge, compact = false }: { challenge: Challenge; compact?: boolean }) => {
    const tiers = [
      { target: challenge.tier1Target, description: challenge.tier1Description, prize: TIER_PRIZES[0] },
      { target: challenge.tier2Target, description: challenge.tier2Description, prize: TIER_PRIZES[1] },
      { target: challenge.tier3Target, description: challenge.tier3Description, prize: TIER_PRIZES[2] },
      { target: challenge.tier4Target, description: challenge.tier4Description, prize: TIER_PRIZES[3] }
    ];

    if (compact) {
      return (
        <div className="flex items-center gap-2">
          {tiers.map((tier, i) => (
            <div key={i} className="flex items-center gap-1">
              <Badge variant="outline" className="text-xs px-1.5 py-0.5">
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
          <div key={i} className="flex items-start gap-3 p-3 rounded-md bg-white/5">
            <div className="flex-shrink-0 mt-0.5">
              <Circle className="w-5 h-5 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-sm">{TIER_LABELS[i]}</span>
                <Badge className="bg-green-500/20 text-green-400 border-green-500">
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

  const ChallengeCard = ({ challenge }: { challenge: Challenge }) => (
    <Card className="bg-card/50 border-white/10 hover-elevate">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-primary" />
            <CardTitle className="text-lg font-semibold">{challenge.name}</CardTitle>
          </div>
          <Badge className="bg-green-500/20 text-green-400 border-green-500">Active</Badge>
        </div>
        <p className="text-sm text-muted-foreground">{challenge.gameId}</p>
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
          <TierProgress challenge={challenge} compact />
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
                <TierProgress challenge={challenge} />
              </div>
            </DialogContent>
          </Dialog>
          
          <Button 
            onClick={() => joinChallenge.mutate(challenge.id)}
            disabled={joinChallenge.isPending}
            className="flex-1"
            data-testid={`button-join-challenge-${challenge.id}`}
          >
            Join ($3.50)
          </Button>
          
          <Dialog open={submitDialogOpen && selectedChallenge?.id === challenge.id} onOpenChange={(open) => {
            setSubmitDialogOpen(open);
            if (open) setSelectedChallenge(challenge);
          }}>
            <DialogTrigger asChild>
              <Button 
                variant="secondary"
                size="icon"
                onClick={() => setSelectedChallenge(challenge)}
                data-testid={`button-submit-score-${challenge.id}`}
              >
                <TrendingUp className="w-4 h-4" />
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
                  <Label>Proof URL (Screenshot/Clip)</Label>
                  <Input
                    type="url"
                    value={proofUrl}
                    onChange={(e) => setProofUrl(e.target.value)}
                    placeholder="https://..."
                    className="bg-background border-white/10"
                    data-testid="input-proof-url"
                  />
                  <p className="text-xs text-muted-foreground">Required for verification</p>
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
        <h1 className="text-4xl font-display font-bold text-white mb-2">Tiered Challenges</h1>
        <p className="text-muted-foreground">
          Pay $3 to enter. Complete AI-generated goals at increasing difficulty to earn $5, $10, $20, or $50 per tier!
        </p>
      </div>

      <div className="mb-6 p-4 rounded-lg bg-gradient-to-r from-green-500/10 to-purple-500/10 border border-white/10">
        <h3 className="font-semibold mb-2 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          How It Works
        </h3>
        <ul className="text-sm text-muted-foreground space-y-1.5">
          <li className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
            <span>Choose a game and pay $3.50 ($3 entry + $0.50 platform fee) to join</span>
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

      {activeChallenges.length === 0 ? (
        <Card className="bg-card/50 border-white/10 p-8 text-center">
          <Target className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No challenges available right now. Check back soon!</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {activeChallenges.map(challenge => (
            <ChallengeCard key={challenge.id} challenge={challenge} />
          ))}
        </div>
      )}
    </div>
  );
}
