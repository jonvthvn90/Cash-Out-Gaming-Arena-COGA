import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  Gamepad2, 
  Trophy, 
  Newspaper, 
  MessageSquare, 
  LogOut, 
  Menu,
  X,
  User as UserIcon,
  Sword,
  Wallet,
  Target,
  BookOpen,
  DollarSign
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { href: "/", label: "Home", icon: Gamepad2 },
    { href: "/play", label: "Play 1v1", icon: Sword },
    { href: "/wager", label: "Wager", icon: DollarSign },
    { href: "/tournaments", label: "Tournaments", icon: Trophy },
    { href: "/challenges", label: "Challenges", icon: Target },
    { href: "/news", label: "News", icon: Newspaper },
    { href: "/blog", label: "Blog", icon: BookOpen },
    { href: "/community", label: "Community", icon: MessageSquare },
    { href: "/wallet", label: "Wallet", icon: Wallet },
  ];

  const isActive = (path: string) => location === path;

  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <img 
                src="/logo.jpg" 
                alt="Cash Out Gaming" 
                className="w-10 h-10 rounded-md object-cover"
                data-testid="img-logo"
              />
              <span className="font-display font-bold text-xl tracking-wider text-white">
                CASH OUT<span className="text-primary"> ARENA</span>
              </span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex space-x-8">
            {links.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={`
                  inline-flex items-center px-1 pt-1 text-sm font-medium border-b-2 transition-colors duration-200
                  ${isActive(link.href) 
                    ? "border-primary text-primary" 
                    : "border-transparent text-muted-foreground hover:text-white hover:border-gray-300"}
                `}
              >
                <link.icon className="w-4 h-4 mr-2" />
                {link.label}
              </Link>
            ))}
          </div>

          {/* User Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="text-right hidden lg:block">
                  <p className="text-sm font-bold text-white">{user.firstName || user.email}</p>
                  <p className="text-xs text-primary">$120.50</p>
                </div>
                <Link href="/profile" data-testid="link-profile-avatar">
                  <Avatar className="h-9 w-9 border-2 border-primary/20 cursor-pointer hover:border-primary transition-colors">
                    <AvatarImage src={(user as any).avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} />
                    <AvatarFallback>{(user.firstName || user.email || "U").substring(0,2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Link>
                <Button variant="ghost" size="icon" onClick={() => logout()}>
                  <LogOut className="w-5 h-5 text-muted-foreground hover:text-destructive transition-colors" />
                </Button>
              </div>
            ) : (
              <Button 
                onClick={() => window.location.href = "/api/login"}
                className="bg-primary hover:bg-primary/90 text-black font-bold"
              >
                Login with Replit
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="w-6 h-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-card border-l border-border">
                <div className="flex flex-col space-y-4 mt-8">
                  {links.map((link) => (
                    <Link 
                      key={link.href} 
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                      className={`
                        flex items-center px-4 py-3 rounded-md text-base font-medium transition-colors
                        ${isActive(link.href)
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-white/5 hover:text-white"}
                      `}
                    >
                      <link.icon className="w-5 h-5 mr-3" />
                      {link.label}
                    </Link>
                  ))}
                  <div className="pt-4 border-t border-border">
                    {user ? (
                      <div className="space-y-4">
                        <Link href="/profile" onClick={() => setIsOpen(false)}>
                          <div className="flex items-center px-4 hover-elevate rounded-md py-2">
                            <Avatar className="h-10 w-10 border-2 border-primary">
                              <AvatarImage src={(user as any).avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} />
                              <AvatarFallback>U</AvatarFallback>
                            </Avatar>
                            <div className="ml-3">
                              <p className="text-sm font-medium text-white">{user.firstName || user.email}</p>
                              <p className="text-xs text-primary">$120.50 Balance</p>
                            </div>
                          </div>
                        </Link>
                        <Button 
                          variant="destructive" 
                          className="w-full justify-start" 
                          onClick={() => logout()}
                        >
                          <LogOut className="w-4 h-4 mr-2" />
                          Sign Out
                        </Button>
                      </div>
                    ) : (
                      <Button 
                        onClick={() => window.location.href = "/api/login"}
                        className="w-full bg-primary text-black font-bold"
                      >
                        Login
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
