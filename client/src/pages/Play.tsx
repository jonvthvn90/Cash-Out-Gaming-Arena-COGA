import { useMatches, useCreateMatch } from "@/hooks/use-matches";
import { MatchCard } from "@/components/MatchCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Filter, Gamepad2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";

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
  
  const { data: gameConfigs } = useQuery<GameConfig[]>({
    queryKey: ["/api/game-config"]
  });

  const { register, handleSubmit, reset, setValue } = useForm<CreateMatchForm>();

  const selectedGame = gameConfigs?.find(g => g.id === selectedGameId);

  const onSubmit = (data: CreateMatchForm) => {
    createMatch.mutate({
      game: data.game,
      entryFee: Number(data.entryFee),
      prizePool: Number(data.entryFee) * 1.8,
      format: "1v1",
      maxPlayers: 2
    }, {
      onSuccess: () => {
        setIsOpen(false);
        reset();
        setSelectedGameId("");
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
                            <Badge variant="outline" className="text-xs bg-purple-500/10 text-purple-400 border-purple-500/50 ml-2">
                              Twitch
                            </Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedGame && !selectedGame.apiAvailable && (
                  <p className="text-xs text-purple-400 mt-1">
                    This game requires Twitch streaming for match verification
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
