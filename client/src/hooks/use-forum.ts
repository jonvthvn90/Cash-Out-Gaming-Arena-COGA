import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export interface Thread {
  id: number;
  title: string;
  category: "General" | "Strategy" | "LFG" | "Support";
  author: string;
  replies: number;
  views: number;
  lastActive: string;
  pinned?: boolean;
}

const MOCK_THREADS: Thread[] = [
  { id: 1, title: "Official Tournament Rules 2024", category: "General", author: "Admin", replies: 0, views: 1250, lastActive: new Date().toISOString(), pinned: true },
  { id: 2, title: "Looking for 2v2 partner (Diamond rank)", category: "LFG", author: "SniperElite", replies: 5, views: 42, lastActive: new Date(Date.now() - 3600000).toISOString() },
  { id: 3, title: "How to counter the new SMG meta?", category: "Strategy", author: "NoobMaster", replies: 12, views: 156, lastActive: new Date(Date.now() - 7200000).toISOString() },
];

export function useThreads() {
  return useQuery({
    queryKey: ["/api/forum/threads"],
    queryFn: async () => {
      try {
        const res = await fetch("/api/forum/threads");
        if (!res.ok) return MOCK_THREADS;
        return await res.json();
      } catch {
        return MOCK_THREADS;
      }
    }
  });
}

export function useCreateThread() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Thread>) => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/threads"] });
    }
  });
}
