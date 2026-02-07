import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { 
  LogOut, 
  Menu,
  Wallet,
  Shield
} from "lucide-react";
import logoImage from "@assets/464060370_525458707008727_3175568798900886758_n_1767642230805.jpg";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const { data: profile } = useQuery<{ balance: number; role?: string }>({
    queryKey: ['/api/user/profile'],
    enabled: !!user,
  });

  const allLinks = [
    { href: "/compete", label: "Compete" },
    { href: "/play", label: "Play" },
    { href: "/wager", label: "Wager" },
    { href: "/tournaments", label: "Tournaments" },
    { href: "/challenges", label: "Challenges" },
    { href: "/rules", label: "Rules" },
    { href: "/news", label: "News" },
    { href: "/blog", label: "Blog" },
    { href: "/community", label: "Community" },
  ];

  const isActive = (path: string) => location === path;
  const balance = profile?.balance ? (profile.balance / 100).toFixed(2) : "0.00";

  return (
    <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-14 items-center gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <img 
              src={logoImage} 
              alt="Cash Out Gaming Arena" 
              className="w-10 h-10 rounded-lg object-cover"
            />
            <span className="font-bold text-lg text-white hidden sm:block">
              ¢a$h Out <span className="text-primary">Gaming Arena</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1 flex-1 justify-center">
            {allLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={`
                  px-3 py-2 rounded-lg text-sm font-medium transition-colors
                  ${isActive(link.href) 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:text-white hover:bg-muted/50"}
                `}
                data-testid={`nav-link-${link.label.toLowerCase()}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Link href="/wallet">
                  <Button variant="outline" size="sm" className="gap-2" data-testid="button-wallet-balance">
                    <Wallet className="w-4 h-4" />
                    <span className="font-semibold">${balance}</span>
                  </Button>
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 rounded-lg p-1 hover:bg-muted/50 transition-colors" data-testid="button-user-menu">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={(user as any).avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} />
                        <AvatarFallback className="text-xs">{(user.firstName || user.email || "U").substring(0,2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem asChild>
                      <Link href="/profile" className="cursor-pointer">Profile</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/settings" className="cursor-pointer">Settings</Link>
                    </DropdownMenuItem>
                    {profile?.role === 'admin' && (
                      <DropdownMenuItem asChild>
                        <Link href="/admin" className="cursor-pointer flex items-center text-primary">
                          <Shield className="w-4 h-4 mr-2" />
                          Admin Panel
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={() => logout()} className="text-destructive cursor-pointer">
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button 
                onClick={() => window.location.href = "/api/login"}
                className="gradient-btn"
                size="sm"
                data-testid="button-login"
              >
                Sign In
              </Button>
            )}
          </div>

          {/* Mobile Menu */}
          <div className="flex items-center md:hidden gap-2">
            {user && (
              <Link href="/wallet">
                <Button variant="ghost" size="sm" className="text-xs">
                  ${balance}
                </Button>
              </Link>
            )}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-card border-l border-border w-72">
                <div className="flex flex-col space-y-2 mt-8">
                  {allLinks.map((link) => (
                    <Link 
                      key={link.href} 
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                      className={`
                        flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors
                        ${isActive(link.href)
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted/50 hover:text-white"}
                      `}
                    >
                      {link.label}
                    </Link>
                  ))}
                  <div className="pt-4 border-t border-border mt-4">
                    {user ? (
                      <div className="space-y-2">
                        <Link href="/profile" onClick={() => setIsOpen(false)}>
                          <div className="flex items-center px-4 py-3 rounded-lg hover:bg-muted/50">
                            <Avatar className="h-10 w-10">
                              <AvatarImage src={(user as any).avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} />
                              <AvatarFallback>U</AvatarFallback>
                            </Avatar>
                            <div className="ml-3">
                              <p className="text-sm font-medium text-white">{user.firstName || user.email}</p>
                              <p className="text-xs text-muted-foreground">View Profile</p>
                            </div>
                          </div>
                        </Link>
                        {profile?.role === 'admin' && (
                          <Link 
                            href="/admin" 
                            onClick={() => setIsOpen(false)}
                            className="flex items-center px-4 py-3 rounded-lg text-primary hover:bg-muted/50"
                          >
                            <Shield className="w-4 h-4 mr-2" />
                            Admin Panel
                          </Link>
                        )}
                        <Button 
                          variant="ghost" 
                          className="w-full justify-start text-destructive" 
                          onClick={() => logout()}
                        >
                          <LogOut className="w-4 h-4 mr-2" />
                          Sign Out
                        </Button>
                      </div>
                    ) : (
                      <Button 
                        onClick={() => window.location.href = "/api/login"}
                        className="w-full gradient-btn"
                      >
                        Sign In
                      </Button>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
