import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export interface Match {
  id: number;
  game: string;
  format: "1v1" | "2v2" | "Tournament";
  entryFee: number;
  prizePool: number;
  status: "open" | "live" | "in_progress" | "completed";
  players: number;
  maxPlayers: number;
  startTime: string;
}

// Mock data generator for MVP
const MOCK_MATCHES: Match[] = [
  { id: 1, game: "Call of Duty: MW3", format: "1v1", entryFee: 10, prizePool: 18, status: "open", players: 1, maxPlayers: 2, startTime: new Date().toISOString() },
  { id: 2, game: "FC 24", format: "Tournament", entryFee: 5, prizePool: 100, status: "open", players: 12, maxPlayers: 32, startTime: new Date(Date.now() + 3600000).toISOString() },
  { id: 3, game: "Fortnite", format: "1v1", entryFee: 25, prizePool: 45, status: "live", players: 2, maxPlayers: 2, startTime: new Date().toISOString() },
  { id: 4, game: "NBA 2K24", format: "1v1", entryFee: 50, prizePool: 90, status: "open", players: 0, maxPlayers: 2, startTime: new Date().toISOString() },
];

export function useMatches() {
  return useQuery({
    queryKey: ["/api/matches"],
    queryFn: async () => {
      // MVP: Return mock data if API fails or doesn't exist yet
      try {
        const res = await fetch("/api/matches");
        if (!res.ok) return MOCK_MATCHES;
        return await res.json();
      } catch {
        return MOCK_MATCHES;
      }
    },
  });
}

export function useCreateMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Match>) => {
      // In a real app: await apiRequest("POST", "/api/matches", data);
      // Simulating network delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      return { ...data, id: Math.random(), status: 'open', players: 1 };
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
      // In a real app: await apiRequest("POST", `/api/matches/${matchId}/join`);
      await new Promise(resolve => setTimeout(resolve, 800));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
    },
  });
}
