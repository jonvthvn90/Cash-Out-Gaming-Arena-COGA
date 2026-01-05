import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Shield, Users, Trophy, Gamepad2, DollarSign, Settings, 
  TrendingUp, AlertTriangle, UserCog, FileText, MessageSquare,
  CreditCard, Plus, Edit, Trash2, CheckCircle, XCircle, Eye,
  Calendar, Clock, Ban, RefreshCw
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import type { Tournament, News, ForumCategory, ForumThread, Match, Challenge, Transaction } from "@shared/schema";

interface AdminStats {
  totalUsers: number;
  totalChallenges: number;
  activeChallenges: number;
  totalMatches: number;
  totalTournaments: number;
  pendingPayouts: number;
  totalRevenue: number;
}

interface UserProfile {
  id: string;
  role: string;
  balance: number;
  username?: string;
  bio?: string;
  xp?: number;
  psnId?: string;
  xboxGamertag?: string;
  steamId?: string;
  epicGamesId?: string;
  riotId?: string;
  activisionId?: string;
}

interface GameConfig {
  id: string;
  name: string;
  category: string;
  platforms: string[];
  apiProvider: string | null;
  apiAvailable: boolean;
  imageUrl: string;
  description: string;
}

export default function AdminPage() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("overview");

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/user/profile"]
  });

  const { data: stats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
    enabled: profile?.role === "admin"
  });

  const { data: allUsers } = useQuery<UserProfile[]>({
    queryKey: ["/api/users"],
    enabled: profile?.role === "admin"
  });

  const { data: tournaments } = useQuery<Tournament[]>({
    queryKey: ["/api/tournaments"],
    enabled: profile?.role === "admin"
  });

  const { data: news } = useQuery<News[]>({
    queryKey: ["/api/news"],
    enabled: profile?.role === "admin"
  });

  const { data: forumCategories } = useQuery<ForumCategory[]>({
    queryKey: ["/api/forum/categories"],
    enabled: profile?.role === "admin"
  });

  const { data: matches } = useQuery<Match[]>({
    queryKey: ["/api/matches"],
    enabled: profile?.role === "admin"
  });

  const { data: challenges } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges"],
    enabled: profile?.role === "admin"
  });

  const { data: gameConfigs } = useQuery<GameConfig[]>({
    queryKey: ["/api/game-config"],
    enabled: profile?.role === "admin"
  });

  const { data: pendingTransactions } = useQuery<Transaction[]>({
    queryKey: ["/api/admin/pending-payouts"],
    enabled: profile?.role === "admin"
  });

  if (profileLoading) {
    return (
      <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-10 w-48 bg-white/10 rounded" />
          <div className="h-64 bg-white/5 rounded-lg" />
        </div>
      </div>
    );
  }

  if (profile?.role !== "admin") {
    return (
      <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        <Card className="bg-card/50 border-white/10">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-12 h-12 mx-auto text-yellow-500 mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
            <p className="text-muted-foreground mb-4">
              You don't have admin permissions to access this page.
            </p>
            <Button onClick={() => navigate("/")} data-testid="button-go-home">
              Go Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <Shield className="w-10 h-10 text-primary" />
          Admin Dashboard
        </h1>
        <p className="text-muted-foreground">Complete platform management and controls.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <ScrollArea className="w-full">
          <TabsList className="bg-white/5 flex-wrap h-auto p-1 gap-1">
            <TabsTrigger value="overview" data-testid="tab-overview">
              <TrendingUp className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="tournaments" data-testid="tab-tournaments">
              <Trophy className="w-4 h-4 mr-2" />
              Tournaments
            </TabsTrigger>
            <TabsTrigger value="blog" data-testid="tab-blog">
              <FileText className="w-4 h-4 mr-2" />
              Blog
            </TabsTrigger>
            <TabsTrigger value="forum" data-testid="tab-forum">
              <MessageSquare className="w-4 h-4 mr-2" />
              Forum
            </TabsTrigger>
            <TabsTrigger value="payouts" data-testid="tab-payouts">
              <CreditCard className="w-4 h-4 mr-2" />
              Payouts
            </TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">
              <Users className="w-4 h-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="games" data-testid="tab-games">
              <Gamepad2 className="w-4 h-4 mr-2" />
              Games
            </TabsTrigger>
            <TabsTrigger value="matches" data-testid="tab-matches">
              <Gamepad2 className="w-4 h-4 mr-2" />
              Matches
            </TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>
        </ScrollArea>

        <TabsContent value="overview">
          <OverviewTab stats={stats} statsLoading={statsLoading} />
        </TabsContent>

        <TabsContent value="tournaments">
          <TournamentManagement tournaments={tournaments || []} gameConfigs={gameConfigs || []} />
        </TabsContent>

        <TabsContent value="blog">
          <BlogManagement news={news || []} />
        </TabsContent>

        <TabsContent value="forum">
          <ForumManagement categories={forumCategories || []} />
        </TabsContent>

        <TabsContent value="payouts">
          <PayoutManagement transactions={pendingTransactions || []} />
        </TabsContent>

        <TabsContent value="users">
          <UserManagement users={allUsers || []} />
        </TabsContent>

        <TabsContent value="games">
          <GameManagement games={gameConfigs || []} />
        </TabsContent>

        <TabsContent value="matches">
          <MatchManagement matches={matches || []} />
        </TabsContent>

        <TabsContent value="settings">
          <PlatformSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function OverviewTab({ stats, statsLoading }: { stats?: AdminStats; statsLoading: boolean }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="bg-card/50 border-white/10">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <Users className="w-8 h-8 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Total Users</p>
              <p className="text-2xl font-bold text-white" data-testid="stat-total-users">
                {statsLoading ? "..." : stats?.totalUsers || 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/50 border-white/10">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <div>
              <p className="text-sm text-muted-foreground">Active Challenges</p>
              <p className="text-2xl font-bold text-white" data-testid="stat-active-challenges">
                {statsLoading ? "..." : stats?.activeChallenges || 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/50 border-white/10">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <Gamepad2 className="w-8 h-8 text-green-400" />
            <div>
              <p className="text-sm text-muted-foreground">Total Matches</p>
              <p className="text-2xl font-bold text-white" data-testid="stat-total-matches">
                {statsLoading ? "..." : stats?.totalMatches || 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/50 border-white/10">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <TrendingUp className="w-8 h-8 text-purple-400" />
            <div>
              <p className="text-sm text-muted-foreground">Tournaments</p>
              <p className="text-2xl font-bold text-white" data-testid="stat-tournaments">
                {statsLoading ? "..." : stats?.totalTournaments || 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/50 border-white/10">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <CreditCard className="w-8 h-8 text-orange-400" />
            <div>
              <p className="text-sm text-muted-foreground">Pending Payouts</p>
              <p className="text-2xl font-bold text-white" data-testid="stat-pending-payouts">
                {statsLoading ? "..." : stats?.pendingPayouts || 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/50 border-white/10">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <DollarSign className="w-8 h-8 text-green-500" />
            <div>
              <p className="text-sm text-muted-foreground">Total Revenue</p>
              <p className="text-2xl font-bold text-green-400" data-testid="stat-revenue">
                ${statsLoading ? "..." : ((stats?.totalRevenue || 0) / 100).toFixed(2)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TournamentManagement({ tournaments, gameConfigs }: { tournaments: Tournament[]; gameConfigs: GameConfig[] }) {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    gameId: "",
    prizePool: "",
    entryFee: "",
    startTime: "",
    maxPlayers: "32",
    twitchUrl: ""
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/tournaments", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      setIsCreateOpen(false);
      resetForm();
      toast({ title: "Tournament Created", description: "Tournament has been created successfully." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => 
      apiRequest("PATCH", `/api/admin/tournaments/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      setEditingTournament(null);
      resetForm();
      toast({ title: "Tournament Updated", description: "Tournament has been updated successfully." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/admin/tournaments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments"] });
      toast({ title: "Tournament Deleted", description: "Tournament has been deleted." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const resetForm = () => {
    setFormData({ name: "", description: "", gameId: "", prizePool: "", entryFee: "", startTime: "", maxPlayers: "32", twitchUrl: "" });
  };

  const handleSubmit = () => {
    const data = {
      name: formData.name,
      description: formData.description,
      gameId: parseInt(formData.gameId),
      prizePool: parseInt(formData.prizePool) * 100,
      entryFee: parseInt(formData.entryFee) * 100,
      startTime: new Date(formData.startTime).toISOString(),
      maxPlayers: parseInt(formData.maxPlayers),
      twitchUrl: formData.twitchUrl || null
    };

    if (editingTournament) {
      updateMutation.mutate({ id: editingTournament.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const openEdit = (t: Tournament) => {
    setEditingTournament(t);
    setFormData({
      name: t.name,
      description: t.description || "",
      gameId: t.gameId.toString(),
      prizePool: ((t.prizePool || 0) / 100).toString(),
      entryFee: ((t.entryFee || 0) / 100).toString(),
      startTime: new Date(t.startTime).toISOString().slice(0, 16),
      maxPlayers: (t.maxPlayers || 32).toString(),
      twitchUrl: t.twitchUrl || ""
    });
  };

  return (
    <Card className="bg-card/50 border-white/10">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Tournament Management
          </CardTitle>
          <CardDescription>Create, edit, and manage tournaments</CardDescription>
        </div>
        <Dialog open={isCreateOpen || !!editingTournament} onOpenChange={(open) => {
          if (!open) { setIsCreateOpen(false); setEditingTournament(null); resetForm(); }
          else setIsCreateOpen(true);
        }}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-tournament">
              <Plus className="w-4 h-4 mr-2" /> Create Tournament
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-white/10 text-white max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingTournament ? "Edit Tournament" : "Create Tournament"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} 
                  className="bg-background border-white/10" data-testid="input-tournament-name" />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} 
                  className="bg-background border-white/10" data-testid="input-tournament-description" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Game</Label>
                  <Select value={formData.gameId} onValueChange={(v) => setFormData({...formData, gameId: v})}>
                    <SelectTrigger className="bg-background border-white/10" data-testid="select-tournament-game">
                      <SelectValue placeholder="Select game" />
                    </SelectTrigger>
                    <SelectContent>
                      {gameConfigs.map((g, i) => (
                        <SelectItem key={g.id} value={(i + 1).toString()}>{g.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Max Players</Label>
                  <Input type="number" value={formData.maxPlayers} onChange={(e) => setFormData({...formData, maxPlayers: e.target.value})} 
                    className="bg-background border-white/10" data-testid="input-tournament-max-players" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Prize Pool ($)</Label>
                  <Input type="number" value={formData.prizePool} onChange={(e) => setFormData({...formData, prizePool: e.target.value})} 
                    className="bg-background border-white/10" data-testid="input-tournament-prize" />
                </div>
                <div className="space-y-2">
                  <Label>Entry Fee ($)</Label>
                  <Input type="number" value={formData.entryFee} onChange={(e) => setFormData({...formData, entryFee: e.target.value})} 
                    className="bg-background border-white/10" data-testid="input-tournament-entry" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Start Time</Label>
                <Input type="datetime-local" value={formData.startTime} onChange={(e) => setFormData({...formData, startTime: e.target.value})} 
                  className="bg-background border-white/10" data-testid="input-tournament-time" />
              </div>
              <div className="space-y-2">
                <Label>Twitch Stream URL (optional)</Label>
                <Input value={formData.twitchUrl} onChange={(e) => setFormData({...formData, twitchUrl: e.target.value})} 
                  placeholder="https://twitch.tv/..." className="bg-background border-white/10" data-testid="input-tournament-twitch" />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button variant="outline" onClick={() => { setIsCreateOpen(false); setEditingTournament(null); resetForm(); }}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-tournament">
                {(createMutation.isPending || updateMutation.isPending) ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {tournaments.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No tournaments yet</p>
          ) : (
            tournaments.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-4 bg-white/5 rounded-md" data-testid={`row-tournament-${t.id}`}>
                <div className="flex items-center gap-4">
                  <Trophy className="w-6 h-6 text-yellow-500" />
                  <div>
                    <p className="font-medium text-white">{t.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(t.startTime).toLocaleDateString()} - {t.maxPlayers} players
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={t.status === "upcoming" ? "default" : t.status === "live" ? "destructive" : "secondary"}>
                    {t.status}
                  </Badge>
                  <span className="text-green-400 font-medium">${((t.prizePool || 0) / 100).toFixed(0)}</span>
                  <Button size="icon" variant="ghost" onClick={() => openEdit(t)} data-testid={`button-edit-tournament-${t.id}`}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="text-red-400" onClick={() => deleteMutation.mutate(t.id)} data-testid={`button-delete-tournament-${t.id}`}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function BlogManagement({ news }: { news: News[] }) {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<News | null>(null);
  const [formData, setFormData] = useState({ title: "", content: "", imageUrl: "", isMeme: false });

  const createMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/blog", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      setIsCreateOpen(false);
      resetForm();
      toast({ title: "Post Created", description: "Blog post has been published." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => 
      apiRequest("PATCH", `/api/admin/blog/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      setEditingPost(null);
      resetForm();
      toast({ title: "Post Updated", description: "Blog post has been updated." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/admin/blog/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/news"] });
      toast({ title: "Post Deleted", description: "Blog post has been deleted." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const resetForm = () => {
    setFormData({ title: "", content: "", imageUrl: "", isMeme: false });
  };

  const handleSubmit = () => {
    if (editingPost) {
      updateMutation.mutate({ id: editingPost.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const openEdit = (post: News) => {
    setEditingPost(post);
    setFormData({ title: post.title, content: post.content, imageUrl: post.imageUrl || "", isMeme: post.isMeme || false });
  };

  return (
    <Card className="bg-card/50 border-white/10">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-400" />
            Blog & Meme Management
          </CardTitle>
          <CardDescription>Create and manage blog posts and memes</CardDescription>
        </div>
        <Dialog open={isCreateOpen || !!editingPost} onOpenChange={(open) => {
          if (!open) { setIsCreateOpen(false); setEditingPost(null); resetForm(); }
          else setIsCreateOpen(true);
        }}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-post">
              <Plus className="w-4 h-4 mr-2" /> Create Post
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-white/10 text-white max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingPost ? "Edit Post" : "Create Post"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} 
                  className="bg-background border-white/10" data-testid="input-post-title" />
              </div>
              <div className="space-y-2">
                <Label>Content</Label>
                <Textarea value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} 
                  className="bg-background border-white/10 min-h-32" data-testid="input-post-content" />
              </div>
              <div className="space-y-2">
                <Label>Image URL (optional)</Label>
                <Input value={formData.imageUrl} onChange={(e) => setFormData({...formData, imageUrl: e.target.value})} 
                  placeholder="https://..." className="bg-background border-white/10" data-testid="input-post-image" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="isMeme" checked={formData.isMeme} onChange={(e) => setFormData({...formData, isMeme: e.target.checked})} 
                  className="rounded" data-testid="checkbox-is-meme" />
                <Label htmlFor="isMeme">This is a meme post</Label>
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button variant="outline" onClick={() => { setIsCreateOpen(false); setEditingPost(null); resetForm(); }}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-save-post">
                {(createMutation.isPending || updateMutation.isPending) ? "Saving..." : "Publish"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {news.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No posts yet</p>
          ) : (
            news.map((post) => (
              <div key={post.id} className="flex items-center justify-between p-4 bg-white/5 rounded-md" data-testid={`row-post-${post.id}`}>
                <div className="flex items-center gap-4">
                  <FileText className="w-6 h-6 text-blue-400" />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-white">{post.title}</p>
                      {post.isMeme && <Badge variant="secondary" className="text-xs">Meme</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : "Draft"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="icon" variant="ghost" onClick={() => openEdit(post)} data-testid={`button-edit-post-${post.id}`}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="text-red-400" onClick={() => deleteMutation.mutate(post.id)} data-testid={`button-delete-post-${post.id}`}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ForumManagement({ categories }: { categories: ForumCategory[] }) {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", description: "", slug: "" });

  const createMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/forum/categories", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/categories"] });
      setIsCreateOpen(false);
      setFormData({ name: "", description: "", slug: "" });
      toast({ title: "Category Created", description: "Forum category has been created." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/admin/forum/categories/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forum/categories"] });
      toast({ title: "Category Deleted", description: "Forum category has been deleted." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  return (
    <Card className="bg-card/50 border-white/10">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-green-400" />
            Forum Management
          </CardTitle>
          <CardDescription>Manage forum categories and moderate content</CardDescription>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-category">
              <Plus className="w-4 h-4 mr-2" /> Add Category
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-white/10 text-white">
            <DialogHeader>
              <DialogTitle>Create Forum Category</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')})} 
                  className="bg-background border-white/10" data-testid="input-category-name" />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input value={formData.slug} onChange={(e) => setFormData({...formData, slug: e.target.value})} 
                  className="bg-background border-white/10" data-testid="input-category-slug" />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} 
                  className="bg-background border-white/10" data-testid="input-category-description" />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
              <Button onClick={() => createMutation.mutate(formData)} disabled={createMutation.isPending} data-testid="button-save-category">
                {createMutation.isPending ? "Creating..." : "Create"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {categories.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No categories yet</p>
          ) : (
            categories.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between p-4 bg-white/5 rounded-md" data-testid={`row-category-${cat.id}`}>
                <div className="flex items-center gap-4">
                  <MessageSquare className="w-6 h-6 text-green-400" />
                  <div>
                    <p className="font-medium text-white">{cat.name}</p>
                    <p className="text-sm text-muted-foreground">/{cat.slug}</p>
                  </div>
                </div>
                <Button size="icon" variant="ghost" className="text-red-400" onClick={() => deleteMutation.mutate(cat.id)} data-testid={`button-delete-category-${cat.id}`}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function PayoutManagement({ transactions }: { transactions: Transaction[] }) {
  const { toast } = useToast();

  const approveMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("POST", `/api/admin/payouts/${id}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pending-payouts"] });
      toast({ title: "Payout Approved", description: "Withdrawal has been approved and processed." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const rejectMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("POST", `/api/admin/payouts/${id}/reject`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pending-payouts"] });
      toast({ title: "Payout Rejected", description: "Withdrawal has been rejected and refunded." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const pendingWithdrawals = transactions.filter(t => t.type === 'withdrawal' && t.status === 'pending');

  return (
    <Card className="bg-card/50 border-white/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-orange-400" />
          Payout Processing
        </CardTitle>
        <CardDescription>Review and process withdrawal requests</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {pendingWithdrawals.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No pending payouts</p>
          ) : (
            pendingWithdrawals.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-4 bg-white/5 rounded-md" data-testid={`row-payout-${tx.id}`}>
                <div className="flex items-center gap-4">
                  <CreditCard className="w-6 h-6 text-orange-400" />
                  <div>
                    <p className="font-medium text-white">User: {tx.userId.slice(0, 8)}...</p>
                    <p className="text-sm text-muted-foreground">
                      {tx.description} - {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : ""}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xl font-bold text-green-400">${(tx.amount / 100).toFixed(2)}</span>
                  <Button size="sm" onClick={() => approveMutation.mutate(tx.id)} disabled={approveMutation.isPending} 
                    className="bg-green-600 hover:bg-green-700" data-testid={`button-approve-payout-${tx.id}`}>
                    <CheckCircle className="w-4 h-4 mr-1" /> Approve
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => rejectMutation.mutate(tx.id)} disabled={rejectMutation.isPending} data-testid={`button-reject-payout-${tx.id}`}>
                    <XCircle className="w-4 h-4 mr-1" /> Reject
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function UserManagement({ users }: { users: UserProfile[] }) {
  const { toast } = useToast();
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const setRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => 
      apiRequest("POST", "/api/admin/set-role", { targetUserId: userId, role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({ title: "Role Updated", description: "User role has been updated." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const banMutation = useMutation({
    mutationFn: async (userId: string) => apiRequest("POST", `/api/admin/users/${userId}/ban`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({ title: "User Banned", description: "User has been banned from the platform." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const filteredUsers = users.filter(u => 
    u.username?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Card className="bg-card/50 border-white/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCog className="w-5 h-5 text-primary" />
          User Management
        </CardTitle>
        <CardDescription>Manage user accounts, roles, and profiles</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input 
          placeholder="Search users by name or ID..." 
          value={searchQuery} 
          onChange={(e) => setSearchQuery(e.target.value)}
          className="bg-background border-white/10"
          data-testid="input-search-users"
        />
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {filteredUsers.slice(0, 50).map((user) => (
            <div key={user.id} className="flex items-center justify-between p-4 bg-white/5 rounded-md" data-testid={`row-user-${user.id}`}>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  {user.role === "admin" ? (
                    <Shield className="w-5 h-5 text-primary" />
                  ) : (
                    <Users className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-white">{user.username || "Unknown"}</p>
                  <p className="text-xs text-muted-foreground truncate max-w-[200px]">{user.id}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={user.role === "admin" ? "default" : "secondary"}>{user.role}</Badge>
                <span className="text-sm text-green-400">${((user.balance || 0) / 100).toFixed(2)}</span>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="icon" variant="ghost" onClick={() => setSelectedUser(user)} data-testid={`button-view-user-${user.id}`}>
                      <Eye className="w-4 h-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-card border-white/10 text-white">
                    <DialogHeader>
                      <DialogTitle>User Details: {user.username || user.id.slice(0, 8)}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 mt-4">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div><span className="text-muted-foreground">ID:</span> {user.id}</div>
                        <div><span className="text-muted-foreground">Role:</span> {user.role}</div>
                        <div><span className="text-muted-foreground">Balance:</span> ${((user.balance || 0) / 100).toFixed(2)}</div>
                        <div><span className="text-muted-foreground">XP:</span> {user.xp || 0}</div>
                        {user.psnId && <div><span className="text-muted-foreground">PSN:</span> {user.psnId}</div>}
                        {user.xboxGamertag && <div><span className="text-muted-foreground">Xbox:</span> {user.xboxGamertag}</div>}
                        {user.steamId && <div><span className="text-muted-foreground">Steam:</span> {user.steamId}</div>}
                      </div>
                      <Separator className="bg-white/10" />
                      <div className="flex gap-2">
                        <Select onValueChange={(role) => setRoleMutation.mutate({ userId: user.id, role })}>
                          <SelectTrigger className="bg-background border-white/10">
                            <SelectValue placeholder="Change role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="player">Player</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button variant="destructive" onClick={() => banMutation.mutate(user.id)} data-testid={`button-ban-user-${user.id}`}>
                          <Ban className="w-4 h-4 mr-2" /> Ban User
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function GameManagement({ games }: { games: GameConfig[] }) {
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: "", name: "", category: "", platforms: "", apiProvider: "", apiAvailable: false, imageUrl: "", description: ""
  });

  const addGameMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/games", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/game-config"] });
      setIsAddOpen(false);
      toast({ title: "Game Added", description: "Game has been added to the platform." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const removeGameMutation = useMutation({
    mutationFn: async (id: string) => apiRequest("DELETE", `/api/admin/games/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/game-config"] });
      toast({ title: "Game Removed", description: "Game has been removed from the platform." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  return (
    <Card className="bg-card/50 border-white/10">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-purple-400" />
            Game Management
          </CardTitle>
          <CardDescription>Add, configure, and remove supported games</CardDescription>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-game">
              <Plus className="w-4 h-4 mr-2" /> Add Game
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-white/10 text-white">
            <DialogHeader>
              <DialogTitle>Add New Game</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Game ID</Label>
                  <Input value={formData.id} onChange={(e) => setFormData({...formData, id: e.target.value})} 
                    placeholder="e.g., apex-legends" className="bg-background border-white/10" data-testid="input-game-id" />
                </div>
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} 
                    placeholder="e.g., Apex Legends" className="bg-background border-white/10" data-testid="input-game-name" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={formData.category} onValueChange={(v) => setFormData({...formData, category: v})}>
                    <SelectTrigger className="bg-background border-white/10">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sports">Sports</SelectItem>
                      <SelectItem value="fighting">Fighting</SelectItem>
                      <SelectItem value="battle-royale">Battle Royale</SelectItem>
                      <SelectItem value="tactical-shooter">Tactical Shooter</SelectItem>
                      <SelectItem value="moba">MOBA</SelectItem>
                      <SelectItem value="racing">Racing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Platforms (comma-separated)</Label>
                  <Input value={formData.platforms} onChange={(e) => setFormData({...formData, platforms: e.target.value})} 
                    placeholder="PC, PlayStation, Xbox" className="bg-background border-white/10" data-testid="input-game-platforms" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} 
                  className="bg-background border-white/10" data-testid="input-game-description" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="apiAvailable" checked={formData.apiAvailable} 
                  onChange={(e) => setFormData({...formData, apiAvailable: e.target.checked})} className="rounded" />
                <Label htmlFor="apiAvailable">API Available (Auto-verification)</Label>
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
              <Button onClick={() => addGameMutation.mutate({...formData, platforms: formData.platforms.split(',').map(p => p.trim())})} 
                disabled={addGameMutation.isPending} data-testid="button-save-game">
                {addGameMutation.isPending ? "Adding..." : "Add Game"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 md:grid-cols-2">
          {games.map((game) => (
            <div key={game.id} className="flex items-center justify-between p-4 bg-white/5 rounded-md" data-testid={`row-game-${game.id}`}>
              <div className="flex items-center gap-4">
                <Gamepad2 className="w-6 h-6 text-purple-400" />
                <div>
                  <p className="font-medium text-white">{game.name}</p>
                  <p className="text-xs text-muted-foreground">{game.category}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {game.apiAvailable ? (
                  <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/50">API</Badge>
                ) : (
                  <Badge variant="outline" className="bg-purple-500/10 text-purple-400 border-purple-500/50">Twitch</Badge>
                )}
                <Button size="icon" variant="ghost" className="text-red-400" onClick={() => removeGameMutation.mutate(game.id)} data-testid={`button-remove-game-${game.id}`}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function MatchManagement({ matches }: { matches: Match[] }) {
  const { toast } = useToast();

  const verifyMutation = useMutation({
    mutationFn: async ({ matchId, winnerId }: { matchId: number; winnerId: string }) => 
      apiRequest("POST", `/api/admin/matches/${matchId}/verify`, { winnerId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
      toast({ title: "Match Verified", description: "Match result has been verified and payouts processed." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const cancelMutation = useMutation({
    mutationFn: async (matchId: number) => apiRequest("POST", `/api/admin/matches/${matchId}/cancel`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/matches"] });
      toast({ title: "Match Cancelled", description: "Match has been cancelled and wagers refunded." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const disputedMatches = matches.filter(m => m.status === 'disputed');
  const activeMatches = matches.filter(m => m.status === 'in_progress');

  return (
    <div className="space-y-6">
      <Card className="bg-card/50 border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            Disputed Matches ({disputedMatches.length})
          </CardTitle>
          <CardDescription>Matches requiring admin review and decision</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {disputedMatches.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No disputed matches</p>
            ) : (
              disputedMatches.map((match) => (
                <div key={match.id} className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-md" data-testid={`row-dispute-${match.id}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-medium text-white">Match #{match.id}</p>
                      <p className="text-sm text-muted-foreground">
                        {match.player1Id.slice(0, 8)}... vs {match.player2Id?.slice(0, 8) || "TBD"}...
                      </p>
                    </div>
                    <Badge variant="destructive">Disputed</Badge>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <Button size="sm" onClick={() => verifyMutation.mutate({ matchId: match.id, winnerId: match.player1Id })} data-testid={`button-verify-p1-${match.id}`}>
                      Player 1 Wins
                    </Button>
                    {match.player2Id && (
                      <Button size="sm" onClick={() => verifyMutation.mutate({ matchId: match.id, winnerId: match.player2Id! })} data-testid={`button-verify-p2-${match.id}`}>
                        Player 2 Wins
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => cancelMutation.mutate(match.id)} data-testid={`button-cancel-match-${match.id}`}>
                      Cancel & Refund
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/50 border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-green-400" />
            Active Matches ({activeMatches.length})
          </CardTitle>
          <CardDescription>Currently in-progress matches</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {activeMatches.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No active matches</p>
            ) : (
              activeMatches.map((match) => (
                <div key={match.id} className="flex items-center justify-between p-4 bg-white/5 rounded-md" data-testid={`row-match-${match.id}`}>
                  <div className="flex items-center gap-4">
                    <Gamepad2 className="w-6 h-6 text-green-400" />
                    <div>
                      <p className="font-medium text-white">Match #{match.id}</p>
                      <p className="text-sm text-muted-foreground">
                        Wager: ${((match.wagerAmount || 0) / 100).toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge>In Progress</Badge>
                    <Button size="sm" variant="outline" onClick={() => cancelMutation.mutate(match.id)} data-testid={`button-cancel-active-${match.id}`}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PlatformSettings() {
  return (
    <Card className="bg-card/50 border-white/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" />
          Platform Configuration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="p-4 bg-white/5 rounded-lg">
            <h4 className="font-medium mb-2 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-green-400" />
              Platform Fee
            </h4>
            <p className="text-2xl font-bold text-primary">$0.50</p>
            <p className="text-sm text-muted-foreground mt-1">Per match/challenge entry</p>
          </div>
          <div className="p-4 bg-white/5 rounded-lg">
            <h4 className="font-medium mb-2 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-500" />
              Challenge Entry Fee
            </h4>
            <p className="text-2xl font-bold text-primary">$3.00</p>
            <p className="text-sm text-muted-foreground mt-1">Standard tier challenge</p>
          </div>
        </div>

        <Separator className="bg-white/10" />

        <div>
          <h4 className="font-medium mb-3">Prize Tier Structure</h4>
          <div className="grid gap-2 sm:grid-cols-4">
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-md text-center">
              <p className="text-xs text-muted-foreground">Tier 1</p>
              <p className="text-lg font-bold text-green-400">$5</p>
            </div>
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-md text-center">
              <p className="text-xs text-muted-foreground">Tier 2</p>
              <p className="text-lg font-bold text-green-400">$10</p>
            </div>
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-md text-center">
              <p className="text-xs text-muted-foreground">Tier 3</p>
              <p className="text-lg font-bold text-green-400">$20</p>
            </div>
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-md text-center">
              <p className="text-xs text-muted-foreground">Tier 4</p>
              <p className="text-lg font-bold text-green-400">$50</p>
            </div>
          </div>
        </div>

        <Separator className="bg-white/10" />

        <div>
          <h4 className="font-medium mb-3">Payment Methods</h4>
          <div className="flex gap-2 flex-wrap">
            <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/50">Stripe</Badge>
            <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/50">Cash App Pay</Badge>
            <Badge variant="outline" className="bg-blue-600/10 text-blue-300 border-blue-500/50">PayPal</Badge>
            <Badge variant="outline" className="bg-cyan-500/10 text-cyan-400 border-cyan-500/50">Venmo</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
