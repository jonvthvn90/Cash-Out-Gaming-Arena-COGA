import { useMatches } from "@/hooks/use-matches";
import { MatchCard } from "@/components/MatchCard";
import { Trophy } from "lucide-react";

export default function Tournaments() {
  const { data: matches, isLoading } = useMatches();
  
  const tournaments = matches?.filter(m => m.format === 'Tournament');

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <div className="inline-flex items-center justify-center p-3 bg-secondary/20 rounded-full mb-6 ring-1 ring-secondary/50">
          <Trophy className="w-8 h-8 text-secondary" />
        </div>
        <h1 className="text-5xl font-display font-black text-white mb-4 uppercase tracking-tight">
          Major Tournaments
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Compete against the best for massive prize pools. Prove you are the champion.
        </p>
      </div>

      {isLoading ? (
        <div className="text-center">Loading tournaments...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tournaments?.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
          {(!tournaments || tournaments.length === 0) && (
            <div className="col-span-full text-center py-20 bg-card/30 rounded-2xl border border-dashed border-white/10">
              <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <p className="text-muted-foreground">No active tournaments at the moment.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
