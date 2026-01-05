import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export interface Match {
  id: number;
  game: string;
  gameId: number;
  format: "1v1" | "2v2" | "Tournament";
  entryFee: number;
  prizePool: number;
  status: "open" | "live" | "in_progress" | "completed";
  players: number;
  maxPlayers: number;
  startTime: string;
  player1?: { id: string; firstName?: string; lastName?: string };
  player2?: { id: string; firstName?: string; lastName?: string } | null;
  twitchUrl?: string | null;
}

interface BackendMatch {
  id: number;
  gameId: number;
  player1Id: string;
  player2Id: string | null;
  wagerAmount: number | null;
  status: string;
  winnerId: string | null;
  scorePlayer1: number | null;
  scorePlayer2: number | null;
  twitchUrl: string | null;
  createdAt: string | null;
  game: { id: number; name: string; imageUrl: string; description?: string };
  player1: { id: string; firstName?: string; lastName?: string };
  player2: { id: string; firstName?: string; lastName?: string } | null;
}

function transformMatch(m: BackendMatch): Match {
  const wagerInDollars = (m.wagerAmount || 0) / 100;
  return {
    id: m.id,
    game: m.game?.name || "Unknown Game",
    gameId: m.gameId,
    format: "1v1",
    entryFee: wagerInDollars,
    prizePool: wagerInDollars * 1.8,
    status: m.status as Match["status"],
    players: m.player2Id ? 2 : 1,
    maxPlayers: 2,
    startTime: m.createdAt || new Date().toISOString(),
    player1: m.player1,
    player2: m.player2,
    twitchUrl: m.twitchUrl,
  };
}

export function useMatches() {
  return useQuery({
    queryKey: ["/api/matches"],
    queryFn: async (): Promise<Match[]> => {
      const res = await fetch("/api/matches");
      if (!res.ok) return [];
      const data: BackendMatch[] = await res.json();
      return data.map(transformMatch);
    },
  });
}

export function useCreateMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { gameId: number; wagerAmount: number }) => {
      return apiRequest("POST", "/api/matches", {
        gameId: data.gameId,
        wagerAmount: data.wagerAmount,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
    },
  });
}

export function useJoinMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (matchId: number) => {
      return apiRequest("POST", `/api/matches/${matchId}/join`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
    },
  });
}
