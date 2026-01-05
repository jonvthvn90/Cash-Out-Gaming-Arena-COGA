import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest, getQueryFn } from "@/lib/queryClient";
import type { ForumThread, ForumCategory } from "@shared/schema";

export function useForumCategories() {
  return useQuery<ForumCategory[]>({
    queryKey: ["/api/forum/categories"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });
}

export function useThreads(categoryId?: number | null) {
  return useQuery<ForumThread[]>({
    queryKey: ["/api/forum/threads", categoryId],
    queryFn: getQueryFn({ on401: "throw" }),
    select: (data) => categoryId ? data.filter(t => t.categoryId === categoryId) : data,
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
