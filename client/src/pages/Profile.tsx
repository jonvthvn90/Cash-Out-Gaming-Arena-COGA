import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { 
  User, Trophy, Gamepad2, DollarSign, Calendar, 
  Twitter, MessageSquare, Target, Star, Shield,
  Edit, Settings
} from "lucide-react";
import { SiDiscord, SiPlaystation, SiSteam, SiEpicgames, SiInstagram, SiTiktok } from "react-icons/si";
import { Gamepad } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";

interface UserProfile {
  id: string;
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  avatarUrl?: string;
  twitterHandle?: string;
  discordId?: string;
  instagramHandle?: string;
  tiktokHandle?: string;
  psnId?: string;
  xboxGamertag?: string;
  steamId?: string;
  epicGamesId?: string;
  riotId?: string;
  activisionId?: string;
  xp?: number;
  balance?: number;
  role?: string;
}

interface MatchStats {
  totalMatches: number;
  wins: number;
  losses: number;
  winRate: number;
}

export default function ProfilePage() {
  const [, params] = useRoute("/profile/:id");
  const { user: currentUser } = useAuth();
  const profileId = params?.id;
  
  const isOwnProfile = !profileId || profileId === currentUser?.id;
  const targetId = profileId || currentUser?.id;

  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ["/api/users", targetId, "profile"],
    queryFn: async () => {
      const res = await fetch(isOwnProfile ? "/api/user/profile" : `/api/users/${targetId}/profile`);
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    },
    enabled: !!targetId,
  });

  const { data: transactions } = useQuery({
    queryKey: ["/api/user/transactions"],
    enabled: isOwnProfile,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-white/10" />
            <div className="space-y-2">
              <div className="h-8 w-48 bg-white/10 rounded" />
              <div className="h-4 w-32 bg-white/10 rounded" />
            </div>
          </div>
          <div className="h-64 bg-white/5 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!profile && !isLoading) {
    return (
      <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <Card className="bg-card border-white/10">
          <CardContent className="p-10 text-center">
            <User className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Profile Not Found</h2>
            <p className="text-muted-foreground">This user profile doesn't exist or is private.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const displayName = profile?.firstName || profile?.username || profile?.email?.split("@")[0] || "Player";
  const balanceDollars = ((profile?.balance || 0) / 100).toFixed(2);

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <Card className="bg-card border-white/10 mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <Avatar className="w-24 h-24 border-4 border-primary/30">
              <AvatarImage src={profile?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile?.email || profile?.id}`} />
              <AvatarFallback className="text-2xl">{displayName.substring(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <h1 className="text-3xl font-display font-bold text-white" data-testid="text-username">
                  {displayName}
                </h1>
                {profile?.role === "admin" && (
                  <Badge variant="destructive" className="gap-1">
                    <Shield className="w-3 h-3" />
                    Admin
                  </Badge>
                )}
              </div>
              
              {profile?.bio && (
                <p className="text-muted-foreground mb-3">{profile.bio}</p>
              )}
              
              <div className="flex items-center gap-4 flex-wrap text-sm text-muted-foreground">
                {profile?.xp !== undefined && (
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span>{profile.xp} XP</span>
                  </div>
                )}
                {isOwnProfile && (
                  <div className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4 text-primary" />
                    <span>${balanceDollars}</span>
                  </div>
                )}
              </div>
            </div>

            {isOwnProfile && (
              <div className="flex gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href="/settings">
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="bg-card border-white/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Matches Played</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-display font-bold text-white" data-testid="text-matches">0</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-white/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Win Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-display font-bold text-primary" data-testid="text-winrate">0%</div>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-white/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tournaments Won</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-display font-bold text-white" data-testid="text-tournaments">0</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="platforms" className="space-y-4">
        <TabsList className="bg-card border border-white/10">
          <TabsTrigger value="platforms" data-testid="tab-platforms">Gaming Platforms</TabsTrigger>
          <TabsTrigger value="socials" data-testid="tab-socials">Social Links</TabsTrigger>
          {isOwnProfile && <TabsTrigger value="history" data-testid="tab-history">Match History</TabsTrigger>}
        </TabsList>

        <TabsContent value="platforms">
          <Card className="bg-card border-white/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Gamepad2 className="w-5 h-5 text-primary" />
                Linked Gaming Accounts
              </CardTitle>
              <CardDescription>
                Game platform IDs for matchmaking and stat verification
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { icon: SiPlaystation, label: "PlayStation Network", value: profile?.psnId, color: "text-blue-500" },
                { icon: Gamepad, label: "Xbox Gamertag", value: profile?.xboxGamertag, color: "text-green-500" },
                { icon: SiSteam, label: "Steam ID", value: profile?.steamId, color: "text-white" },
                { icon: SiEpicgames, label: "Epic Games", value: profile?.epicGamesId, color: "text-white" },
                { icon: Target, label: "Riot ID", value: profile?.riotId, color: "text-red-500" },
                { icon: Target, label: "Activision ID", value: profile?.activisionId, color: "text-orange-500" },
              ].map((platform, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                  <div className="flex items-center gap-3">
                    <platform.icon className={`w-5 h-5 ${platform.color}`} />
                    <span className="text-sm text-muted-foreground">{platform.label}</span>
                  </div>
                  <span className="text-sm text-white font-medium">
                    {platform.value || <span className="text-muted-foreground italic">Not linked</span>}
                  </span>
                </div>
              ))}
              
              {isOwnProfile && (
                <Button asChild variant="outline" className="w-full mt-4">
                  <Link href="/settings">
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Platform Links
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="socials">
          <Card className="bg-card border-white/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <MessageSquare className="w-5 h-5 text-primary" />
                Social Connections
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                <div className="flex items-center gap-3">
                  <Twitter className="w-5 h-5 text-sky-500" />
                  <span className="text-sm text-muted-foreground">Twitter / X</span>
                </div>
                <span className="text-sm text-white font-medium">
                  {profile?.twitterHandle ? `@${profile.twitterHandle}` : <span className="text-muted-foreground italic">Not linked</span>}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                <div className="flex items-center gap-3">
                  <SiDiscord className="w-5 h-5 text-indigo-500" />
                  <span className="text-sm text-muted-foreground">Discord</span>
                </div>
                <span className="text-sm text-white font-medium">
                  {profile?.discordId || <span className="text-muted-foreground italic">Not linked</span>}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                <div className="flex items-center gap-3">
                  <SiInstagram className="w-5 h-5 text-pink-500" />
                  <span className="text-sm text-muted-foreground">Instagram</span>
                </div>
                <span className="text-sm text-white font-medium">
                  {profile?.instagramHandle ? `@${profile.instagramHandle}` : <span className="text-muted-foreground italic">Not linked</span>}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                <div className="flex items-center gap-3">
                  <SiTiktok className="w-5 h-5" />
                  <span className="text-sm text-muted-foreground">TikTok</span>
                </div>
                <span className="text-sm text-white font-medium">
                  {profile?.tiktokHandle ? `@${profile.tiktokHandle}` : <span className="text-muted-foreground italic">Not linked</span>}
                </span>
              </div>
              
              {isOwnProfile && (
                <Button asChild variant="outline" className="w-full mt-4">
                  <Link href="/settings">
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Social Links
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {isOwnProfile && (
          <TabsContent value="history">
            <Card className="bg-card border-white/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Trophy className="w-5 h-5 text-primary" />
                  Recent Matches
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-10 text-muted-foreground">
                  <Gamepad2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No match history yet</p>
                  <p className="text-sm">Play some matches to see your history here!</p>
                  <Button asChild className="mt-4">
                    <Link href="/play">Find a Match</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
