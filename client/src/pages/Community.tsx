import { useThreads, useCreateThread, useForumCategories } from "@/hooks/use-forum";
import { useChatRooms, useChatMessages, useSendMessage } from "@/hooks/use-chat";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Users, Hash, Send, LogIn, ArrowLeft } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import type { ForumThread, ChatRoom, ForumCategory } from "@shared/schema";

export default function Community() {
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const { data: categories } = useForumCategories();
  const { data: threads, isLoading: threadsLoading } = useThreads(selectedCategory);
  const { data: chatRooms, isLoading: roomsLoading } = useChatRooms();
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const createThread = useCreateThread();
  const sendMessage = useSendMessage();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCategoryId, setNewCategoryId] = useState<number>(1);
  const [activeTab, setActiveTab] = useState("forum");
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: messages, isLoading: messagesLoading } = useChatMessages(selectedRoom?.id || null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleCreate = () => {
    if (!user) {
      toast({ title: "Login Required", variant: "destructive" });
      return;
    }
    createThread.mutate({
      title: newTitle,
      content: newContent,
      categoryId: newCategoryId,
    }, {
      onSuccess: () => {
        setIsOpen(false);
        setNewTitle("");
        setNewContent("");
        setNewCategoryId(categories?.[0]?.id || 1);
        toast({ title: "Thread Created!" });
      },
      onError: () => {
        toast({ title: "Failed to create thread", variant: "destructive" });
      }
    });
  };

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedRoom) return;
    sendMessage.mutate({
      roomId: selectedRoom.id,
      content: messageInput.trim()
    }, {
      onSuccess: () => {
        setMessageInput("");
      },
      onError: () => {
        toast({ title: "Failed to send message", variant: "destructive" });
      }
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center py-10 px-4">
        <Card className="glass-card border-none max-w-md w-full">
          <CardContent className="p-8 text-center space-y-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-primary/20 flex items-center justify-center">
              <Users className="w-8 h-8 text-primary" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-display font-bold text-white">Join the Community</h2>
              <p className="text-muted-foreground">
                Sign in to access chat rooms, forums, and connect with other players.
              </p>
            </div>
            <div className="space-y-3">
              <Button 
                className="w-full bg-primary text-black font-bold" 
                size="lg"
                onClick={() => window.location.href = "/api/login"}
                data-testid="button-login-community"
              >
                <LogIn className="mr-2 w-5 h-5" />
                Sign In to Continue
              </Button>
              <p className="text-xs text-muted-foreground">
                Sign in with Google, GitHub, Apple, X, or email
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex items-center justify-between mb-6">
          <TabsList className="bg-card/50">
            <TabsTrigger value="forum" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-forum">
              <MessageSquare className="w-4 h-4 mr-2" /> Forum
            </TabsTrigger>
            <TabsTrigger value="chat" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-chat">
              <Users className="w-4 h-4 mr-2" /> Chat Rooms
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="forum" className="mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="space-y-6">
              <Card className="glass-card border-none">
                <CardContent className="p-6">
                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-muted-foreground text-sm uppercase mb-3">Categories</h3>
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className={`w-full flex items-center justify-between p-2 rounded hover-elevate cursor-pointer text-sm transition-colors ${selectedCategory === null ? "bg-primary/20 text-primary" : "text-gray-300 hover:text-white"}`}
                      data-testid="button-category-all"
                    >
                      <span className="flex items-center gap-2">
                        <Hash className="w-4 h-4 text-primary" /> All Categories
                      </span>
                    </button>
                    {categories?.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`w-full flex items-center justify-between p-2 rounded hover-elevate cursor-pointer text-sm transition-colors ${selectedCategory === cat.id ? "bg-primary/20 text-primary" : "text-gray-300 hover:text-white"}`}
                        data-testid={`button-category-${cat.id}`}
                      >
                        <span className="flex items-center gap-2">
                          <Hash className="w-4 h-4 text-primary" /> {cat.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-3 space-y-6">
              <div className="flex items-center justify-between gap-4 flex-wrap bg-card/50 p-6 rounded-2xl border border-white/5">
                <div>
                  <h1 className="text-3xl font-display font-bold text-white">Community Forum</h1>
                  <p className="text-muted-foreground">Discuss strategies, find teams, and chat with other players.</p>
                </div>
                
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary text-black font-bold" data-testid="button-new-thread">New Thread</Button>
                  </DialogTrigger>
                  <DialogContent className="bg-card border-white/10 text-white sm:max-w-xl">
                    <DialogHeader>
                      <DialogTitle className="font-display">Start a Discussion</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 mt-4">
                      <Input 
                        placeholder="Thread Title" 
                        className="bg-background border-white/10"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        data-testid="input-thread-title"
                      />
                      <Select 
                        value={String(newCategoryId)} 
                        onValueChange={(val) => setNewCategoryId(Number(val))}
                      >
                        <SelectTrigger className="bg-background border-white/10" data-testid="select-thread-category">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories?.map((cat) => (
                            <SelectItem key={cat.id} value={String(cat.id)} data-testid={`option-category-${cat.id}`}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Textarea 
                        placeholder="What's on your mind?" 
                        className="bg-background border-white/10 min-h-[200px]"
                        value={newContent}
                        onChange={(e) => setNewContent(e.target.value)}
                        data-testid="input-thread-content"
                      />
                      <Button onClick={handleCreate} disabled={createThread.isPending || !newTitle.trim() || !newContent.trim()} className="w-full bg-primary text-black" data-testid="button-submit-thread">
                        {createThread.isPending ? "Posting..." : "Post Thread"}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="space-y-4">
                {threadsLoading ? (
                  <div className="text-center py-10">Loading threads...</div>
                ) : (
                  (threads as ForumThread[] | undefined)?.map((thread: ForumThread) => (
                    <Card key={thread.id} className="glass-card hover-elevate transition-colors cursor-pointer" data-testid={`card-thread-${thread.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="space-y-2">
                            <div className="flex items-center gap-3 flex-wrap">
                              <h3 className="text-lg font-bold text-white hover:text-primary transition-colors">
                                {thread.title}
                              </h3>
                              <Badge variant="secondary" className="text-xs">
                                {categories?.find(c => c.id === thread.categoryId)?.name || "General"}
                              </Badge>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              Posted by <span className="text-primary">{thread.authorId}</span> • {formatDistanceToNow(new Date(thread.createdAt || Date.now()), { addSuffix: true })}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-6 text-sm text-muted-foreground">
                            <div className="flex flex-col items-center">
                              <span className="font-bold text-white text-lg">{thread.viewCount || 0}</span>
                              <span className="text-xs uppercase">Views</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="chat" className="mt-0">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-[calc(100vh-200px)]">
            <div className="space-y-4">
              <Card className="glass-card border-none h-full">
                <CardHeader className="pb-2">
                  <h3 className="font-display font-bold text-white">Chat Rooms</h3>
                </CardHeader>
                <CardContent className="p-4">
                  {roomsLoading ? (
                    <div className="text-center py-4 text-muted-foreground">Loading rooms...</div>
                  ) : chatRooms && chatRooms.length > 0 ? (
                    <div className="space-y-2">
                      {chatRooms.map((room) => (
                        <Button
                          key={room.id}
                          variant={selectedRoom?.id === room.id ? "default" : "ghost"}
                          className={`w-full justify-start ${selectedRoom?.id === room.id ? "bg-primary text-black" : ""}`}
                          onClick={() => setSelectedRoom(room)}
                          data-testid={`button-room-${room.id}`}
                        >
                          <Hash className="w-4 h-4 mr-2" />
                          {room.name}
                        </Button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground text-sm">
                      No chat rooms available yet.
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-3">
              <Card className="glass-card border-none h-full flex flex-col">
                {selectedRoom ? (
                  <>
                    <CardHeader className="border-b border-white/10 pb-4 flex-row items-center gap-4">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="lg:hidden"
                        onClick={() => setSelectedRoom(null)}
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </Button>
                      <div>
                        <h3 className="font-display font-bold text-white flex items-center gap-2">
                          <Hash className="w-5 h-5 text-primary" />
                          {selectedRoom.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {selectedRoom.type === "public" ? "Public room" : "Private room"}
                        </p>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
                      <ScrollArea className="flex-1 p-4">
                        {messagesLoading ? (
                          <div className="text-center py-10 text-muted-foreground">Loading messages...</div>
                        ) : messages && messages.length > 0 ? (
                          <div className="space-y-4">
                            {[...messages].reverse().map((msg) => (
                              <div key={msg.id} className="flex items-start gap-3" data-testid={`message-${msg.id}`}>
                                <Avatar className="w-8 h-8">
                                  <AvatarImage src={msg.user?.profileImageUrl || undefined} />
                                  <AvatarFallback className="bg-primary/20 text-primary text-xs">
                                    {msg.user?.firstName?.[0] || "U"}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-white text-sm">
                                      {msg.user?.firstName || "User"}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      {formatDistanceToNow(new Date(msg.createdAt || Date.now()), { addSuffix: true })}
                                    </span>
                                  </div>
                                  <p className="text-gray-300 text-sm break-words">{msg.content}</p>
                                </div>
                              </div>
                            ))}
                            <div ref={messagesEndRef} />
                          </div>
                        ) : (
                          <div className="text-center py-10 text-muted-foreground">
                            No messages yet. Start the conversation!
                          </div>
                        )}
                      </ScrollArea>
                      <div className="p-4 border-t border-white/10">
                        <div className="flex gap-2">
                          <Input
                            placeholder="Type a message..."
                            className="bg-background border-white/10 flex-1"
                            value={messageInput}
                            onChange={(e) => setMessageInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
                            data-testid="input-chat-message"
                          />
                          <Button 
                            size="icon" 
                            className="bg-primary text-black"
                            onClick={handleSendMessage}
                            disabled={sendMessage.isPending || !messageInput.trim()}
                            data-testid="button-send-message"
                          >
                            <Send className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </>
                ) : (
                  <CardContent className="flex-1 flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Select a chat room to start chatting</p>
                    </div>
                  </CardContent>
                )}
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
