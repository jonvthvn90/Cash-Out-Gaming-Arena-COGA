import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest, getQueryFn } from "@/lib/queryClient";
import type { ForumThread } from "@shared/schema";

export function useThreads() {
  return useQuery<ForumThread[]>({
    queryKey: ["/api/forum/threads"],
    queryFn: getQueryFn({ on401: "throw" }),
  });
}

export function useCreateThread() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { title: string; content: string; categoryId: number }) => {
      const res = await apiRequest("POST", "/api/forum/threads", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/threads"] });
    }
  });
}
