import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { 
  Gamepad2, 
  Trophy, 
  LogOut, 
  Menu,
  Wallet,
  DollarSign,
  ChevronDown
} from "lucide-react";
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

  const { data: profile } = useQuery<{ balance: number }>({
    queryKey: ['/api/user/profile'],
    enabled: !!user,
  });

  const mainLinks = [
    { href: "/play", label: "Play", icon: Gamepad2 },
    { href: "/wager", label: "Wager", icon: DollarSign },
    { href: "/tournaments", label: "Tournaments", icon: Trophy },
  ];

  const moreLinks = [
    { href: "/challenges", label: "Challenges" },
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
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-white hidden sm:block">
              Ca$h Out <span className="text-primary">Gaming Arena</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1 flex-1 justify-center">
            {mainLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium transition-colors
                  ${isActive(link.href) 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:text-white hover:bg-muted/50"}
                `}
                data-testid={`nav-link-${link.label.toLowerCase()}`}
              >
                {link.label}
              </Link>
            ))}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-white hover:bg-muted/50 transition-colors flex items-center gap-1">
                  More <ChevronDown className="w-4 h-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="w-40">
                {moreLinks.map((link) => (
                  <DropdownMenuItem key={link.href} asChild>
                    <Link href={link.href} className="cursor-pointer">
                      {link.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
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
                  {[...mainLinks, ...moreLinks].map((link) => (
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
