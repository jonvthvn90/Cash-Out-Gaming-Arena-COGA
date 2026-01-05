import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Shield, Users, Trophy, Gamepad2, DollarSign, Settings, 
  TrendingUp, AlertTriangle, CheckCircle, UserCog
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface AdminStats {
  totalUsers: number;
  totalChallenges: number;
  activeChallenges: number;
  totalMatches: number;
  totalTournaments: number;
}

interface UserProfile {
  id: string;
  role: string;
  balance: number;
  username?: string;
  bio?: string;
  xp?: number;
}

export default function AdminPage() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [selectedUserId, setSelectedUserId] = useState("");
  const [newRole, setNewRole] = useState("");

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ["/api/user/profile"]
  });

  const { data: stats, isLoading: statsLoading, error: statsError } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
    enabled: profile?.role === "admin"
  });

  const { data: allUsers } = useQuery<UserProfile[]>({
    queryKey: ["/api/users"],
    enabled: profile?.role === "admin"
  });

  const setRoleMutation = useMutation({
    mutationFn: async ({ targetUserId, role }: { targetUserId: string; role: string }) => {
      return apiRequest("POST", "/api/admin/set-role", { targetUserId, role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "Role Updated",
        description: "User role has been updated successfully."
      });
      setSelectedUserId("");
      setNewRole("");
    },
    onError: (error: any) => {
      toast({
        title: "Failed to update role",
        description: error.message || "Could not update user role",
        variant: "destructive"
      });
    }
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
        <p className="text-muted-foreground">Manage users, challenges, and platform settings.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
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
      </div>

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList className="bg-white/5">
          <TabsTrigger value="users" data-testid="tab-users">
            <Users className="w-4 h-4 mr-2" />
            User Management
          </TabsTrigger>
          <TabsTrigger value="settings" data-testid="tab-settings">
            <Settings className="w-4 h-4 mr-2" />
            Platform Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-6">
          <Card className="bg-card/50 border-white/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCog className="w-5 h-5 text-primary" />
                Manage User Roles
              </CardTitle>
              <CardDescription>
                Promote users to admin or demote them to player role.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>User ID</Label>
                  <Input
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    placeholder="Enter user ID"
                    className="bg-background border-white/10"
                    data-testid="input-user-id"
                  />
                </div>
                <div className="space-y-2">
                  <Label>New Role</Label>
                  <Select value={newRole} onValueChange={setNewRole}>
                    <SelectTrigger className="bg-background border-white/10" data-testid="select-role">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="player">Player</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button
                onClick={() => setRoleMutation.mutate({ targetUserId: selectedUserId, role: newRole })}
                disabled={!selectedUserId || !newRole || setRoleMutation.isPending}
                data-testid="button-update-role"
              >
                {setRoleMutation.isPending ? "Updating..." : "Update Role"}
              </Button>
            </CardContent>
          </Card>

          {allUsers && allUsers.length > 0 && (
            <Card className="bg-card/50 border-white/10">
              <CardHeader>
                <CardTitle>All Users</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {allUsers.slice(0, 20).map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-3 bg-white/5 rounded-md"
                      data-testid={`row-user-${user.id}`}
                    >
                      <div className="flex items-center gap-3">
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
                      <div className="flex items-center gap-2">
                        <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                          {user.role}
                        </Badge>
                        <span className="text-sm text-green-400">${((user.balance || 0) / 100).toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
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
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
