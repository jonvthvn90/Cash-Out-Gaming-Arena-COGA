import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest, getQueryFn } from "@/lib/queryClient";
import type { ChatRoom, ChatMessage } from "@shared/schema";

export function useChatRooms() {
  return useQuery<ChatRoom[]>({
    queryKey: ["/api/chat/rooms"],
    queryFn: getQueryFn({ on401: "throw" }),
  });
}

export function useChatMessages(roomId: number | null) {
  return useQuery<(ChatMessage & { user: { id: string; firstName: string | null; lastName: string | null; profileImageUrl: string | null } })[]>({
    queryKey: [`/api/chat/rooms/${roomId}/messages`],
    queryFn: getQueryFn({ on401: "throw" }),
    enabled: !!roomId,
    refetchInterval: 3000,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ roomId, content }: { roomId: number; content: string }) => {
      const res = await apiRequest("POST", `/api/chat/rooms/${roomId}/messages`, { content });
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [`/api/chat/rooms/${variables.roomId}/messages`] });
    },
  });
}
