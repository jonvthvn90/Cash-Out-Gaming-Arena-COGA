import { useThreads, useCreateThread } from "@/hooks/use-forum";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MessageSquare, Users, Hash, Pin } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

export default function Community() {
  const { data: threads, isLoading } = useThreads();
  const { user } = useAuth();
  const createThread = useCreateThread();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

  const handleCreate = () => {
    if (!user) {
      toast({ title: "Login Required", variant: "destructive" });
      return;
    }
    createThread.mutate({
      title: newTitle,
      category: "General",
      author: user.username,
      replies: 0,
      views: 0,
      lastActive: new Date().toISOString()
    }, {
      onSuccess: () => {
        setIsOpen(false);
        setNewTitle("");
        setNewContent("");
        toast({ title: "Thread Created!" });
      }
    });
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="glass-card border-none">
            <CardContent className="p-6">
              <Button className="w-full bg-secondary hover:bg-secondary/90 text-white font-bold mb-6" size="lg">
                <MessageSquare className="mr-2 w-5 h-5" /> Chat Rooms
              </Button>
              <div className="space-y-2">
                <h3 className="font-display font-bold text-muted-foreground text-sm uppercase mb-3">Categories</h3>
                {["General", "Strategy", "LFG", "Support", "Off-Topic"].map((cat) => (
                  <div key={cat} className="flex items-center justify-between p-2 rounded hover:bg-white/5 cursor-pointer text-sm text-gray-300 hover:text-white transition-colors">
                    <span className="flex items-center gap-2">
                      <Hash className="w-4 h-4 text-primary" /> {cat}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between bg-card/50 p-6 rounded-2xl border border-white/5">
            <div>
              <h1 className="text-3xl font-display font-bold text-white">Community Forum</h1>
              <p className="text-muted-foreground">Discuss strategies, find teams, and chat with other players.</p>
            </div>
            
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-black font-bold">New Thread</Button>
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
                  />
                  <Textarea 
                    placeholder="What's on your mind?" 
                    className="bg-background border-white/10 min-h-[200px]"
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                  />
                  <Button onClick={handleCreate} disabled={createThread.isPending} className="w-full bg-primary text-black">
                    {createThread.isPending ? "Posting..." : "Post Thread"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center py-10">Loading threads...</div>
            ) : (
              threads?.map((thread) => (
                <Card key={thread.id} className="glass-card hover:bg-white/5 transition-colors cursor-pointer border-l-4 border-l-transparent hover:border-l-primary">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          {thread.pinned && <Pin className="w-4 h-4 text-secondary rotate-45" />}
                          <h3 className="text-lg font-bold text-white hover:text-primary transition-colors">
                            {thread.title}
                          </h3>
                          <span className="px-2 py-0.5 bg-white/10 text-xs rounded text-gray-300">
                            {thread.category}
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Posted by <span className="text-primary">{thread.author}</span> • {formatDistanceToNow(new Date(thread.lastActive), { addSuffix: true })}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-6 text-sm text-muted-foreground">
                        <div className="flex flex-col items-center">
                          <span className="font-bold text-white text-lg">{thread.replies}</span>
                          <span className="text-xs uppercase">Replies</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="font-bold text-white text-lg">{thread.views}</span>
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
    </div>
  );
}
