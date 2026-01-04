import { useMatches, useCreateMatch } from "@/hooks/use-matches";
import { MatchCard } from "@/components/MatchCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Search, Filter } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";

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
  
  const { register, handleSubmit, reset } = useForm<CreateMatchForm>();

  const onSubmit = (data: CreateMatchForm) => {
    createMatch.mutate({
      game: data.game,
      entryFee: Number(data.entryFee),
      prizePool: Number(data.entryFee) * 1.8, // House takes 10%
      format: "1v1",
      maxPlayers: 2
    }, {
      onSuccess: () => {
        setIsOpen(false);
        reset();
        toast({
          title: "Challenge Created",
          description: "Your 1v1 lobby is now open for challengers.",
        });
      }
    });
  };

  const filteredMatches = matches?.filter(m => 
    m.format === '1v1' && 
    m.game.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-display font-bold text-white mb-2">1v1 Arena</h1>
          <p className="text-muted-foreground">Find an opponent and prove your skills.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="bg-primary text-black font-bold hover:bg-primary/90">
              <Plus className="w-5 h-5 mr-2" /> Create Challenge
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-white/10 text-white">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">Create 1v1 Challenge</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-4">
              <div className="space-y-2">
                <Label htmlFor="game">Select Game</Label>
                <select 
                  {...register("game")} 
                  className="w-full bg-background border border-white/10 rounded-md p-2 text-white focus:border-primary focus:outline-none"
                >
                  <option value="Call of Duty: MW3">Call of Duty: MW3</option>
                  <option value="FC 24">FC 24</option>
                  <option value="Fortnite">Fortnite</option>
                  <option value="NBA 2K24">NBA 2K24</option>
                </select>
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
                  {createMatch.isPending ? "Creating..." : "Post Challenge"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search games..." 
            className="pl-10 bg-card/50 border-white/10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline" className="border-white/10 text-muted-foreground">
          <Filter className="w-4 h-4 mr-2" /> Filters
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 bg-card/50 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredMatches?.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      )}
    </div>
  );
}
