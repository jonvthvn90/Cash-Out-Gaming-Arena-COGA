import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/Navigation";
import { ChatBubble } from "@/components/ChatBubble";
import Home from "@/pages/Home";
import Play from "@/pages/Play";
import Wager from "@/pages/Wager";
import Tournaments from "@/pages/Tournaments";
import Challenges from "@/pages/Challenges";
import Community from "@/pages/Community";
import News from "@/pages/News";
import Wallet from "@/pages/Wallet";
import Admin from "@/pages/Admin";
import Blog from "@/pages/Blog";
import Profile from "@/pages/Profile";
import Settings from "@/pages/Settings";
import Login from "@/pages/Login";
import Rules from "@/pages/Rules";
import Compete from "@/pages/Compete";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home}/>
      <Route path="/play" component={Play}/>
      <Route path="/wager" component={Wager}/>
      <Route path="/tournaments" component={Tournaments}/>
      <Route path="/challenges" component={Challenges}/>
      <Route path="/community" component={Community}/>
      <Route path="/news" component={News}/>
      <Route path="/news/:id" component={News}/>
      <Route path="/wallet" component={Wallet}/>
      <Route path="/admin" component={Admin}/>
      <Route path="/blog" component={Blog}/>
      <Route path="/profile" component={Profile}/>
      <Route path="/profile/:id" component={Profile}/>
      <Route path="/settings" component={Settings}/>
      <Route path="/login" component={Login}/>
      <Route path="/rules" component={Rules}/>
      <Route path="/compete" component={Compete}/>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="bg-background text-foreground min-h-screen font-body selection:bg-primary/30">
          <Navigation />
          <Router />
          <ChatBubble />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
