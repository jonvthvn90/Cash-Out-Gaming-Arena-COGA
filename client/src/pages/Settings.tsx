import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Settings as SettingsIcon, User, Gamepad2, Bell, Shield,
  Save, Loader2, Check, Upload, Camera, Link2, Unlink, Copy, CheckCircle2, XCircle, AlertCircle
} from "lucide-react";
import { SiPlaystation, SiSteam, SiEpicgames, SiDiscord, SiInstagram, SiTiktok } from "react-icons/si";
import { Gamepad } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { GAMING_PLATFORMS } from "@shared/schema";

interface LinkedAccount {
  id: number;
  userId: string;
  platform: string;
  platformUserId: string;
  platformUsername?: string;
  verificationCode?: string;
  verificationStatus: string;
  linkedAt: string;
  verifiedAt?: string;
}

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

function AvatarUploadSection({ 
  currentAvatar, 
  userEmail, 
  userName, 
  onAvatarChange 
}: { 
  currentAvatar: string;
  userEmail?: string | null;
  userName: string;
  onAvatarChange: (url: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({ title: "Error", description: "Please select an image file", variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Error", description: "Image must be less than 5MB", variant: "destructive" });
      return;
    }

    setIsUploading(true);
    try {
      const res = await fetch("/api/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: file.name,
          size: file.size,
          contentType: file.type,
        }),
      });
      
      if (!res.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await res.json();

      await fetch(uploadURL, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      onAvatarChange(objectPath);
      toast({ title: "Success", description: "Avatar uploaded successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to upload avatar", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Label>Profile Avatar</Label>
      <div className="flex items-center gap-6">
        <div className="relative">
          <Avatar className="w-20 h-20 border-4 border-primary/30">
            <AvatarImage src={currentAvatar} />
            <AvatarFallback className="text-xl">{userName.substring(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-primary text-black hover:bg-primary/90 transition-colors"
            data-testid="button-upload-avatar"
          >
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            data-testid="input-avatar-file"
          />
        </div>
        <div className="flex-1 space-y-2">
          <p className="text-sm text-muted-foreground">
            Click the camera icon to upload a custom avatar, or choose a preset style below
          </p>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            data-testid="button-upload-avatar-alt"
          >
            {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            Upload Custom Avatar
          </Button>
        </div>
      </div>
    </div>
  );
}

function LinkAccountDialog({ 
  platform, 
  platformName,
  onSuccess 
}: { 
  platform: string; 
  platformName: string;
  onSuccess: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'input' | 'verify'>('input');
  const [platformId, setPlatformId] = useState('');
  const [platformUsername, setPlatformUsername] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [accountId, setAccountId] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const linkMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/user/link-account", {
        platform,
        platformUserId: platformId,
        platformUsername: platformUsername || platformId,
      });
      return res.json();
    },
    onSuccess: (data) => {
      setVerificationCode(data.verificationCode);
      setAccountId(data.id);
      setStep('verify');
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to link account", variant: "destructive" });
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/user/verify-linked-account/${accountId}`);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: `${platformName} account verified!` });
      queryClient.invalidateQueries({ queryKey: ["/api/user/linked-accounts"] });
      setOpen(false);
      setStep('input');
      setPlatformId('');
      setPlatformUsername('');
      onSuccess();
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Verification failed", variant: "destructive" });
    },
  });

  const copyCode = () => {
    navigator.clipboard.writeText(verificationCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const Icon = PLATFORM_ICONS[platform] || Gamepad2;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2" data-testid={`button-link-${platform}`}>
          <Link2 className="w-4 h-4" />
          Link Account
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon className={`w-5 h-5 ${PLATFORM_COLORS[platform]}`} />
            Link {platformName} Account
          </DialogTitle>
          <DialogDescription>
            {step === 'input' 
              ? `Enter your ${platformName} account details to link it to your profile.`
              : `Add the verification code to your ${platformName} profile bio, then click verify.`
            }
          </DialogDescription>
        </DialogHeader>

        {step === 'input' ? (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Account ID / Username</Label>
              <Input
                placeholder={`Your ${platformName} ID`}
                value={platformId}
                onChange={(e) => setPlatformId(e.target.value)}
                data-testid={`input-link-${platform}-id`}
              />
            </div>
            <div className="space-y-2">
              <Label>Display Name (optional)</Label>
              <Input
                placeholder="Your display name on this platform"
                value={platformUsername}
                onChange={(e) => setPlatformUsername(e.target.value)}
                data-testid={`input-link-${platform}-username`}
              />
            </div>
            <Button 
              onClick={() => linkMutation.mutate()} 
              disabled={!platformId || linkMutation.isPending}
              className="w-full"
              data-testid={`button-submit-link-${platform}`}
            >
              {linkMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Continue to Verification
            </Button>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Add this code to your {platformName} profile bio:</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 p-2 bg-black/30 rounded font-mono text-primary">
                  {verificationCode}
                </code>
                <Button size="icon" variant="outline" onClick={copyCode} data-testid="button-copy-code">
                  {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            <div className="text-sm text-muted-foreground space-y-2">
              <p className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-xs">1</span>
                Copy the verification code above
              </p>
              <p className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-xs">2</span>
                Add it to your {platformName} profile bio
              </p>
              <p className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-xs">3</span>
                Click "Verify Account" below
              </p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => setStep('input')} 
                className="flex-1"
              >
                Back
              </Button>
              <Button 
                onClick={() => verifyMutation.mutate()} 
                disabled={verifyMutation.isPending}
                className="flex-1"
                data-testid={`button-verify-${platform}`}
              >
                {verifyMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                Verify Account
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function LinkedAccountCard({ account, onUnlink }: { account: LinkedAccount; onUnlink: () => void }) {
  const { toast } = useToast();
  const platform = GAMING_PLATFORMS.find(p => p.id === account.platform);
  const Icon = PLATFORM_ICONS[account.platform] || Gamepad2;

  const unlinkMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("DELETE", `/api/user/linked-accounts/${account.id}`);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Account Unlinked", description: `${platform?.name} account has been removed.` });
      queryClient.invalidateQueries({ queryKey: ["/api/user/linked-accounts"] });
      onUnlink();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to unlink account", variant: "destructive" });
    },
  });

  return (
    <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg bg-white/10 ${PLATFORM_COLORS[account.platform]}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium text-white">{platform?.name}</span>
            {account.verificationStatus === 'verified' ? (
              <Badge variant="outline" className="text-green-500 border-green-500/50 gap-1">
                <CheckCircle2 className="w-3 h-3" />
                Verified
              </Badge>
            ) : (
              <Badge variant="outline" className="text-yellow-500 border-yellow-500/50 gap-1">
                <AlertCircle className="w-3 h-3" />
                Pending
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {account.platformUsername || account.platformUserId}
          </p>
        </div>
      </div>
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => unlinkMutation.mutate()}
        disabled={unlinkMutation.isPending}
        className="text-red-500 hover:text-red-400 hover:bg-red-500/10"
        data-testid={`button-unlink-${account.platform}`}
      >
        {unlinkMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Unlink className="w-4 h-4" />}
      </Button>
    </div>
  );
}

interface UserProfile {
  id: string;
  avatarUrl?: string;
  bio?: string;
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
}

export default function SettingsPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const { data: profile, isLoading } = useQuery<UserProfile>({
    queryKey: ["/api/user/profile"],
  });

  const { data: linkedAccounts = [] } = useQuery<LinkedAccount[]>({
    queryKey: ["/api/user/linked-accounts"],
  });

  const { data: authStatus } = useQuery<Record<string, boolean>>({
    queryKey: ["/api/gaming/auth-status"],
  });

  const [formData, setFormData] = useState<Partial<UserProfile>>({});
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const success = params.get('success');
    const error = params.get('error');
    
    if (success) {
      const platform = success.replace('_linked', '').toUpperCase();
      toast({
        title: "Account Linked",
        description: `Your ${platform} account has been connected successfully!`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user/linked-accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/gaming/auth-status"] });
      window.history.replaceState({}, '', '/settings');
    } else if (error) {
      const errorMessages: Record<string, string> = {
        'steam_auth_failed': 'Steam authentication failed. Please try again.',
        'xbox_auth_failed': 'Xbox authentication failed. Please try again.',
        'epic_auth_failed': 'Epic Games authentication failed. Please try again.',
        'riot_auth_failed': 'Riot Games authentication failed. Please try again.',
        'session_expired': 'Your session expired. Please log in and try again.',
        'auth_required': 'You must be logged in to link accounts.',
      };
      toast({
        title: "Connection Failed",
        description: errorMessages[error] || 'Failed to connect account. Please try again.',
        variant: "destructive",
      });
      window.history.replaceState({}, '', '/settings');
    }
  }, [toast]);

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<UserProfile>) => {
      const res = await apiRequest("PATCH", "/api/user/profile", data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Settings Saved",
        description: "Your profile has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
      setHasChanges(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleChange = (field: keyof UserProfile, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    updateMutation.mutate(formData);
  };

  const getValue = (field: keyof UserProfile) => {
    return formData[field] !== undefined ? formData[field] : profile?.[field] || "";
  };

  const getLinkedAccount = (platform: string) => {
    return linkedAccounts.find(a => a.platform === platform);
  };

  if (!user) {
    return (
      <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        <Card className="bg-card border-white/10">
          <CardContent className="p-10 text-center">
            <Shield className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Login Required</h2>
            <p className="text-muted-foreground mb-4">You need to be logged in to access settings.</p>
            <Button onClick={() => window.location.href = "/api/login"}>
              Login with Replit
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-10 w-48 bg-white/10 rounded" />
          <div className="h-64 bg-white/5 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
            <SettingsIcon className="w-8 h-8 text-primary" />
            Settings
          </h1>
          <p className="text-muted-foreground mt-1">Manage your profile and preferences</p>
        </div>
        
        {hasChanges && (
          <Button 
            onClick={handleSave} 
            disabled={updateMutation.isPending}
            className="gap-2"
            data-testid="button-save-settings"
          >
            {updateMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Changes
          </Button>
        )}
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="bg-card border border-white/10">
          <TabsTrigger value="profile" data-testid="tab-profile">
            <User className="w-4 h-4 mr-2" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="gaming" data-testid="tab-gaming">
            <Gamepad2 className="w-4 h-4 mr-2" />
            Gaming
          </TabsTrigger>
          <TabsTrigger value="notifications" data-testid="tab-notifications">
            <Bell className="w-4 h-4 mr-2" />
            Notifications
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card className="bg-card border-white/10">
            <CardHeader>
              <CardTitle className="text-white">Profile Information</CardTitle>
              <CardDescription>Update your public profile details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <AvatarUploadSection 
                currentAvatar={getValue("avatarUrl") || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`}
                userEmail={user?.email}
                userName={user?.firstName || user?.email || "U"}
                onAvatarChange={(url) => handleChange("avatarUrl", url)}
              />
              <div className="space-y-2">
                <Label className="text-sm text-muted-foreground">Preset Avatars</Label>
                <div className="flex flex-wrap gap-3">
                  {[
                    { style: "avataaars", label: "Classic" },
                    { style: "bottts", label: "Robot" },
                    { style: "pixel-art", label: "Pixel" },
                    { style: "lorelei", label: "Anime" },
                    { style: "adventurer", label: "Adventure" },
                    { style: "fun-emoji", label: "Fun" },
                  ].map((preset) => (
                    <button
                      key={preset.style}
                      type="button"
                      onClick={() => handleChange("avatarUrl", `https://api.dicebear.com/7.x/${preset.style}/svg?seed=${user?.email}`)}
                      className={`p-1 rounded-lg border-2 transition-all ${
                        getValue("avatarUrl") === `https://api.dicebear.com/7.x/${preset.style}/svg?seed=${user?.email}`
                          ? "border-primary bg-primary/10"
                          : "border-white/10 hover:border-white/30"
                      }`}
                      data-testid={`button-avatar-${preset.style}`}
                    >
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={`https://api.dicebear.com/7.x/${preset.style}/svg?seed=${user?.email}`} />
                      </Avatar>
                    </button>
                  ))}
                </div>
              </div>

              <Separator className="bg-white/10" />

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  placeholder="Tell others about yourself..."
                  value={getValue("bio")}
                  onChange={(e) => handleChange("bio", e.target.value)}
                  className="bg-white/5 border-white/10"
                  data-testid="input-bio"
                />
              </div>

              <Separator className="bg-white/10" />

              <div className="space-y-4">
                <h3 className="text-sm font-medium text-white">Social Links</h3>
                
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="twitter" className="flex items-center gap-2">
                      Twitter / X Handle
                    </Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">@</span>
                      <Input
                        id="twitter"
                        placeholder="username"
                        value={getValue("twitterHandle")}
                        onChange={(e) => handleChange("twitterHandle", e.target.value)}
                        className="pl-8 bg-white/5 border-white/10"
                        data-testid="input-twitter"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="discord" className="flex items-center gap-2">
                      <SiDiscord className="w-4 h-4 text-indigo-500" />
                      Discord Username
                    </Label>
                    <Input
                      id="discord"
                      placeholder="username#1234"
                      value={getValue("discordId")}
                      onChange={(e) => handleChange("discordId", e.target.value)}
                      className="bg-white/5 border-white/10"
                      data-testid="input-discord"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="instagram" className="flex items-center gap-2">
                      <SiInstagram className="w-4 h-4 text-pink-500" />
                      Instagram Handle
                    </Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">@</span>
                      <Input
                        id="instagram"
                        placeholder="username"
                        value={getValue("instagramHandle")}
                        onChange={(e) => handleChange("instagramHandle", e.target.value)}
                        className="pl-8 bg-white/5 border-white/10"
                        data-testid="input-instagram"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="tiktok" className="flex items-center gap-2">
                      <SiTiktok className="w-4 h-4" />
                      TikTok Handle
                    </Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">@</span>
                      <Input
                        id="tiktok"
                        placeholder="username"
                        value={getValue("tiktokHandle")}
                        onChange={(e) => handleChange("tiktokHandle", e.target.value)}
                        className="pl-8 bg-white/5 border-white/10"
                        data-testid="input-tiktok"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gaming">
          <Card className="bg-card border-white/10">
            <CardHeader>
              <CardTitle className="text-white">Gaming Accounts</CardTitle>
              <CardDescription>
                Link your gaming accounts for matchmaking and stat verification. 
                Verified accounts can also be used to log in.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {linkedAccounts.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-white">Linked Accounts</h3>
                  {linkedAccounts.map((account) => (
                    <LinkedAccountCard 
                      key={account.id} 
                      account={account} 
                      onUnlink={() => queryClient.invalidateQueries({ queryKey: ["/api/user/linked-accounts"] })}
                    />
                  ))}
                </div>
              )}

              <Separator className="bg-white/10" />

              <div className="space-y-3">
                <h3 className="text-sm font-medium text-white">Available Platforms</h3>
                <div className="grid gap-3">
                  {GAMING_PLATFORMS.map((platform) => {
                    const linked = getLinkedAccount(platform.id);
                    const Icon = PLATFORM_ICONS[platform.id] || Gamepad2;
                    const isOAuthEnabled = platform.hasOAuth && authStatus?.[platform.id];
                    
                    if (linked) return null;

                    return (
                      <div 
                        key={platform.id}
                        className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg bg-white/10 ${PLATFORM_COLORS[platform.id]}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="font-medium text-white">{platform.name}</span>
                            <p className="text-xs text-muted-foreground">
                              {isOAuthEnabled ? "One-click login" : platform.hasOAuth ? "OAuth not configured" : "Manual verification"}
                            </p>
                          </div>
                        </div>
                        {isOAuthEnabled && platform.authUrl ? (
                          <Button 
                            variant="default" 
                            className="gap-2" 
                            onClick={() => window.location.href = platform.authUrl!}
                            data-testid={`button-oauth-${platform.id}`}
                          >
                            <Link2 className="w-4 h-4" />
                            Connect
                          </Button>
                        ) : (
                          <LinkAccountDialog 
                            platform={platform.id} 
                            platformName={platform.name}
                            onSuccess={() => {}}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-white text-sm">Account Verification</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      After linking, add the verification code to your gaming profile bio. 
                      Once verified, you can use this account to log in to Cash Out Gaming Arena.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card className="bg-card border-white/10">
            <CardHeader>
              <CardTitle className="text-white">Notification Preferences</CardTitle>
              <CardDescription>Control how you receive updates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-white">Match Reminders</p>
                  <p className="text-sm text-muted-foreground">Get notified before your matches start</p>
                </div>
                <Switch defaultChecked data-testid="switch-match-reminders" />
              </div>
              
              <Separator className="bg-white/10" />
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-white">Tournament Updates</p>
                  <p className="text-sm text-muted-foreground">Notifications for tournaments you've joined</p>
                </div>
                <Switch defaultChecked data-testid="switch-tournament-updates" />
              </div>
              
              <Separator className="bg-white/10" />
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-white">Challenge Completions</p>
                  <p className="text-sm text-muted-foreground">Get notified when you complete challenge tiers</p>
                </div>
                <Switch defaultChecked data-testid="switch-challenge-completions" />
              </div>
              
              <Separator className="bg-white/10" />
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-white">Promotional Emails</p>
                  <p className="text-sm text-muted-foreground">News about events and special offers</p>
                </div>
                <Switch data-testid="switch-promo-emails" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {hasChanges && (
        <div className="fixed bottom-6 right-6">
          <Button 
            onClick={handleSave} 
            disabled={updateMutation.isPending}
            size="lg"
            className="gap-2 shadow-lg"
            data-testid="button-save-floating"
          >
            {updateMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Changes
          </Button>
        </div>
      )}
    </div>
  );
}
