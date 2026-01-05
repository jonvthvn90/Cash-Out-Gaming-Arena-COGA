import { useState } from "react";
import { MessageCircle, X, Send, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useChatRooms, useChatMessages, useSendMessage } from "@/hooks/use-chat";
import { useAuth } from "@/hooks/use-auth";
import type { ChatRoom } from "@shared/schema";

export function ChatBubble() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [message, setMessage] = useState("");
  
  const { user } = useAuth();
  const { data: rooms } = useChatRooms();
  const { data: messages } = useChatMessages(selectedRoom?.id ?? null);
  const sendMessage = useSendMessage();

  const handleSend = () => {
    if (!message.trim() || !selectedRoom) return;
    sendMessage.mutate({ roomId: selectedRoom.id, content: message });
    setMessage("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!user) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50" data-testid="chat-bubble-container">
      {isOpen ? (
        <div className="w-80 h-96 bg-card border border-border rounded-lg shadow-lg flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-2 p-3 bg-primary/10 border-b border-border">
            {selectedRoom ? (
              <>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setSelectedRoom(null)}
                  data-testid="button-chat-back"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="flex-1 font-medium text-sm truncate">{selectedRoom.name}</span>
              </>
            ) : (
              <span className="flex-1 font-medium text-sm">Chat Rooms</span>
            )}
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setIsOpen(false)}
              data-testid="button-chat-close"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {selectedRoom ? (
            <>
              <ScrollArea className="flex-1 p-3">
                <div className="space-y-3">
                  {messages?.map((msg) => (
                    <div key={msg.id} className="flex gap-2" data-testid={`chat-message-${msg.id}`}>
                      <Avatar className="w-6 h-6 flex-shrink-0">
                        <AvatarImage src={msg.user?.profileImageUrl || undefined} />
                        <AvatarFallback className="text-xs">
                          {msg.user?.firstName?.[0] || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-1">
                          <span className="text-xs font-medium text-muted-foreground">
                            {msg.user?.firstName || "User"}
                          </span>
                        </div>
                        <p className="text-sm break-words">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                  {(!messages || messages.length === 0) && (
                    <p className="text-xs text-muted-foreground text-center py-4">
                      No messages yet. Start the conversation!
                    </p>
                  )}
                </div>
              </ScrollArea>
              <div className="p-2 border-t border-border flex gap-2">
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type a message..."
                  className="text-sm"
                  data-testid="input-chat-message"
                />
                <Button
                  size="icon"
                  onClick={handleSend}
                  disabled={!message.trim() || sendMessage.isPending}
                  data-testid="button-chat-send"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </>
          ) : (
            <ScrollArea className="flex-1">
              <div className="p-2 space-y-1">
                {rooms?.map((room) => (
                  <button
                    key={room.id}
                    onClick={() => setSelectedRoom(room)}
                    className="w-full text-left p-3 rounded-md hover-elevate active-elevate-2 transition-colors"
                    data-testid={`button-room-${room.id}`}
                  >
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium">{room.name}</span>
                    </div>
                  </button>
                ))}
                {(!rooms || rooms.length === 0) && (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    No chat rooms available
                  </p>
                )}
              </div>
            </ScrollArea>
          )}
        </div>
      ) : (
        <Button
          size="icon"
          className="w-14 h-14 rounded-full shadow-lg"
          onClick={() => setIsOpen(true)}
          data-testid="button-chat-bubble"
        >
          <MessageCircle className="w-6 h-6" />
        </Button>
      )}
    </div>
  );
}
