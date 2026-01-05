import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { 
  Settings as SettingsIcon, User, Gamepad2, Bell, Shield,
  Save, Loader2, Check, Upload, Camera
} from "lucide-react";
import { SiPlaystation, SiSteam, SiEpicgames, SiDiscord, SiInstagram, SiTiktok } from "react-icons/si";
import { Gamepad } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useUpload } from "@/hooks/use-upload";

function AvatarUploadSection({ 
  currentAvatar, 
  userEmail, 
  userName, 
  onAvatarChange 
}: { 
  currentAvatar: string;
  userEmail?: string;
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

  const [formData, setFormData] = useState<Partial<UserProfile>>({});
  const [hasChanges, setHasChanges] = useState(false);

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
      <div className="flex items-center justify-between mb-8">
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
              <CardTitle className="text-white">Gaming Platform IDs</CardTitle>
              <CardDescription>
                Link your gaming accounts for matchmaking and stat verification
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="psn" className="flex items-center gap-2">
                    <SiPlaystation className="w-4 h-4 text-blue-500" />
                    PlayStation Network ID
                  </Label>
                  <Input
                    id="psn"
                    placeholder="Your PSN ID"
                    value={getValue("psnId")}
                    onChange={(e) => handleChange("psnId", e.target.value)}
                    className="bg-white/5 border-white/10"
                    data-testid="input-psn"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="xbox" className="flex items-center gap-2">
                    <Gamepad className="w-4 h-4 text-green-500" />
                    Xbox Gamertag
                  </Label>
                  <Input
                    id="xbox"
                    placeholder="Your Xbox Gamertag"
                    value={getValue("xboxGamertag")}
                    onChange={(e) => handleChange("xboxGamertag", e.target.value)}
                    className="bg-white/5 border-white/10"
                    data-testid="input-xbox"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="steam" className="flex items-center gap-2">
                    <SiSteam className="w-4 h-4" />
                    Steam ID
                  </Label>
                  <Input
                    id="steam"
                    placeholder="Your Steam ID or vanity URL"
                    value={getValue("steamId")}
                    onChange={(e) => handleChange("steamId", e.target.value)}
                    className="bg-white/5 border-white/10"
                    data-testid="input-steam"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="epic" className="flex items-center gap-2">
                    <SiEpicgames className="w-4 h-4" />
                    Epic Games ID
                  </Label>
                  <Input
                    id="epic"
                    placeholder="Your Epic Games username"
                    value={getValue("epicGamesId")}
                    onChange={(e) => handleChange("epicGamesId", e.target.value)}
                    className="bg-white/5 border-white/10"
                    data-testid="input-epic"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="riot">Riot ID</Label>
                  <Input
                    id="riot"
                    placeholder="Name#TAG"
                    value={getValue("riotId")}
                    onChange={(e) => handleChange("riotId", e.target.value)}
                    className="bg-white/5 border-white/10"
                    data-testid="input-riot"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="activision">Activision ID</Label>
                  <Input
                    id="activision"
                    placeholder="Your Activision ID"
                    value={getValue("activisionId")}
                    onChange={(e) => handleChange("activisionId", e.target.value)}
                    className="bg-white/5 border-white/10"
                    data-testid="input-activision"
                  />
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
