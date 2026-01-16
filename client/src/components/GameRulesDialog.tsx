import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen, Users, Gamepad2, Target, Gavel, DollarSign } from "lucide-react";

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

interface GameRulesDialogProps {
  gameId: string;
  gameName: string;
  trigger?: React.ReactNode;
}

export function GameRulesDialog({ gameId, gameName, trigger }: GameRulesDialogProps) {
  const { data: rules } = useQuery<CompetitionRule[]>({
    queryKey: ["/api/competition-rules"]
  });

  const gameRules = rules?.filter(r => r.gameId === gameId && r.organizer === "cashout") || [];
  const rule = gameRules[0];

  const renderSection = (title: string, data: any, Icon: any) => {
    if (!data) return null;
    
    return (
      <div className="space-y-2">
        <h4 className="font-semibold text-white flex items-center gap-2 text-sm">
          <Icon className="w-4 h-4 text-primary" />
          {title}
        </h4>
        <div className="bg-background/50 rounded-lg p-3 space-y-1.5">
          {Object.entries(data).map(([key, value]) => (
            <div key={key} className="flex flex-col sm:flex-row sm:justify-between gap-0.5 text-xs">
              <span className="text-muted-foreground capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}:
              </span>
              <span className="text-white font-medium sm:text-right sm:max-w-[60%]">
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
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="gap-2" data-testid={`button-rules-${gameId}`}>
            <BookOpen className="w-4 h-4" />
            View Rules
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-white">
            <BookOpen className="w-5 h-5 text-primary" />
            {gameName} Rules
          </DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="max-h-[70vh] pr-4">
          {rule ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-primary text-black">Cash Out Gaming Arena</Badge>
                <Badge variant="outline">{rule.format}</Badge>
              </div>
              
              <p className="text-sm text-muted-foreground">{rule.description}</p>
              
              <div className="grid gap-4">
                {renderSection("Eligibility", rule.eligibility, Users)}
                {renderSection("Match Settings", rule.matchSettings, Gamepad2)}
                {renderSection("Scoring Rules", rule.scoringRules, Target)}
                {renderSection("Dispute Process", rule.disputeProcess, Gavel)}
                {renderSection("Prize Information", rule.prizeInfo, DollarSign)}
              </div>

              <div className="bg-primary/10 rounded-lg p-3 border border-primary/30">
                <p className="text-xs text-muted-foreground">
                  <strong className="text-white">Important:</strong> Platform fee is $0.50 (charged to winner only). 
                  All disputes must be filed within the specified timeframe with proper evidence.
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No specific rules found for {gameName}.</p>
              <p className="text-xs text-muted-foreground mt-2">
                Standard platform rules apply. $0.50 fee to winner, screenshot verification required.
              </p>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
