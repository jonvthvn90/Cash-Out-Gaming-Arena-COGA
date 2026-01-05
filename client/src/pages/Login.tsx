import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Loader2, Gamepad2, LogIn, Shield
} from "lucide-react";
import { SiPlaystation, SiSteam, SiEpicgames } from "react-icons/si";
import { Gamepad } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { GAMING_PLATFORMS } from "@shared/schema";

const PLATFORM_ICONS: Record<string, any> = {
  steam: SiSteam,
  epic: SiEpicgames,
  psn: SiPlaystation,
  xbox: Gamepad,
  riot: Gamepad,
  activision: Gamepad2,
};

const PLATFORM_COLORS: Record<string, string> = {
  steam: "text-white",
  epic: "text-white",
  psn: "text-blue-500",
  xbox: "text-green-500",
  riot: "text-red-500",
  activision: "text-orange-500",
};

export default function LoginPage() {
  const { toast } = useToast();
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [platformId, setPlatformId] = useState('');

  const loginWithGamingMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/auth/gaming-login", {
        platform: selectedPlatform,
        platformUserId: platformId,
      });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        window.location.href = "/";
      } else {
        toast({ 
          title: "Login Failed", 
          description: data.message || "This gaming account is not linked to any Cash Out account. Please register first.",
          variant: "destructive" 
        });
      }
    },
    onError: () => {
      toast({ 
        title: "Login Failed", 
        description: "Unable to log in with gaming account. Make sure your account is verified.",
        variant: "destructive" 
      });
    },
  });

  const handleGamingLogin = () => {
    if (!selectedPlatform || !platformId) {
      toast({ title: "Error", description: "Please select a platform and enter your ID", variant: "destructive" });
      return;
    }
    loginWithGamingMutation.mutate();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-primary/5">
      <Card className="w-full max-w-md bg-card border-white/10">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-2">
            <Gamepad2 className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-display text-white">
            Welcome to Cash Out
          </CardTitle>
          <CardDescription>
            Sign in to compete, bet, and win cash prizes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Tabs defaultValue="replit" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-white/5">
              <TabsTrigger value="replit" data-testid="tab-login-replit">
                <LogIn className="w-4 h-4 mr-2" />
                Replit
              </TabsTrigger>
              <TabsTrigger value="gaming" data-testid="tab-login-gaming">
                <Gamepad2 className="w-4 h-4 mr-2" />
                Gaming Account
              </TabsTrigger>
            </TabsList>

            <TabsContent value="replit" className="space-y-4 pt-4">
              <div className="text-center space-y-4">
                <p className="text-sm text-muted-foreground">
                  Sign in with your Replit account to access all features
                </p>
                <Button 
                  className="w-full gap-2"
                  size="lg"
                  onClick={() => window.location.href = "/api/login"}
                  data-testid="button-login-replit"
                >
                  <LogIn className="w-5 h-5" />
                  Continue with Replit
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="gaming" className="space-y-4 pt-4">
              <p className="text-sm text-muted-foreground text-center">
                Login with a verified gaming account
              </p>

              <div className="grid grid-cols-3 gap-2">
                {GAMING_PLATFORMS.map((platform) => {
                  const Icon = PLATFORM_ICONS[platform.id] || Gamepad2;
                  const isSelected = selectedPlatform === platform.id;
                  
                  return (
                    <button
                      key={platform.id}
                      type="button"
                      onClick={() => setSelectedPlatform(platform.id)}
                      className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-1 ${
                        isSelected
                          ? "border-primary bg-primary/10"
                          : "border-white/10 hover:border-white/30 bg-white/5"
                      }`}
                      data-testid={`button-select-${platform.id}`}
                    >
                      <Icon className={`w-6 h-6 ${PLATFORM_COLORS[platform.id]}`} />
                      <span className="text-xs text-muted-foreground">{platform.name}</span>
                    </button>
                  );
                })}
              </div>

              {selectedPlatform && (
                <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                  <div className="space-y-2">
                    <Label>Your {GAMING_PLATFORMS.find(p => p.id === selectedPlatform)?.name} ID</Label>
                    <Input
                      placeholder="Enter your account ID"
                      value={platformId}
                      onChange={(e) => setPlatformId(e.target.value)}
                      className="bg-white/5 border-white/10"
                      data-testid="input-gaming-id"
                    />
                  </div>
                  <Button 
                    className="w-full gap-2"
                    onClick={handleGamingLogin}
                    disabled={!platformId || loginWithGamingMutation.isPending}
                    data-testid="button-login-gaming"
                  >
                    {loginWithGamingMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <LogIn className="w-4 h-4" />
                    )}
                    Sign In
                  </Button>
                </div>
              )}

              <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <div className="flex items-start gap-2">
                  <Shield className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-muted-foreground">
                    Gaming account login only works for verified accounts. 
                    First, create an account with Replit, then link and verify your gaming accounts in Settings.
                  </p>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <Separator className="bg-white/10" />

          <p className="text-xs text-center text-muted-foreground">
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
