import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Gamepad2, Trophy, Users, Zap, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

interface Game {
  id: number;
  name: string;
  imageUrl: string;
  description: string;
}

const FEATURED_GAMES = [
  { id: 1, name: "Fortnite", imageUrl: "https://cdn2.unrealengine.com/fortnite-chapter-5-season-1-key-art-1920x1080-1920x1080-e5c5d11abb95.jpg", category: "Battle Royale" },
  { id: 2, name: "Call of Duty: Warzone", imageUrl: "https://www.callofduty.com/content/dam/atvi/callofduty/cod-touchui/blog/hero/mw-wz/WZ-Season-Three-Announce-TOUT.jpg", category: "Battle Royale" },
  { id: 3, name: "League of Legends", imageUrl: "https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Lux_0.jpg", category: "MOBA" },
  { id: 4, name: "Valorant", imageUrl: "https://images.contentstack.io/v3/assets/bltb6530b271fddd0b1/blt3f2f77b6a6e6a7f0/6662d08c18e9e1d8a45a42d1/Valorant_2024_E8A2_PlayVALORANT_ContentStackThumbnail_1200x625_B3.png", category: "Tactical Shooter" },
  { id: 5, name: "Madden NFL", imageUrl: "https://media.contentapi.ea.com/content/dam/ea/madden-nfl/madden-nfl-24/common/gameplay/mnfl24-hero-xl.png.adapt.crop191x100.628p.png", category: "Sports" },
  { id: 6, name: "NBA 2K", imageUrl: "https://image.api.playstation.com/vulcan/ap/rnd/202309/0921/eaa8a5a5c69d3c95e26e62b2af0d2f6fd9e3f3a9a8fe4461.jpg", category: "Sports" },
  { id: 7, name: "EA FC", imageUrl: "https://media.contentapi.ea.com/content/dam/ea/fc/fc-24/common/gameplay/fc-24-hero-xl.png.adapt.crop191x100.628p.png", category: "Sports" },
  { id: 8, name: "Street Fighter 6", imageUrl: "https://www.streetfighter.com/6/assets/images/global/ogp.jpg", category: "Fighting" },
  { id: 9, name: "Counter-Strike 2", imageUrl: "https://cdn.akamai.steamstatic.com/steam/apps/730/header.jpg", category: "Tactical Shooter" },
  { id: 10, name: "Rocket League", imageUrl: "https://cdn.akamai.steamstatic.com/steam/apps/252950/header.jpg", category: "Sports" },
  { id: 11, name: "PUBG", imageUrl: "https://cdn.akamai.steamstatic.com/steam/apps/578080/header.jpg", category: "Battle Royale" },
  { id: 12, name: "Mortal Kombat 1", imageUrl: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&q=80", category: "Fighting" },
];

export default function Home() {
  const { data: tournaments } = useQuery<any[]>({
    queryKey: ['/api/tournaments'],
  });

  const activeTournaments = tournaments?.filter(t => t.status === 'active')?.length || 0;

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-4"
            >
              Play for <span className="gradient-text">Real Cash</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8"
            >
              Challenge players worldwide in 1v1 matches and tournaments. Win real money playing your favorite games.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link href="/play">
                <Button size="lg" className="gradient-btn px-8 h-12 text-base w-full sm:w-auto" data-testid="button-play-now">
                  <Zap className="w-5 h-5 mr-2" />
                  Play Now
                </Button>
              </Link>
              <Link href="/tournaments">
                <Button size="lg" variant="outline" className="h-12 text-base w-full sm:w-auto" data-testid="button-view-tournaments">
                  <Trophy className="w-5 h-5 mr-2" />
                  Tournaments
                </Button>
              </Link>
            </motion.div>
          </div>

          {/* Stats Row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mb-16"
          >
            <div className="text-center p-4 surface-card" data-testid="stat-tournaments">
              <div className="text-2xl md:text-3xl font-bold text-white">{activeTournaments}</div>
              <div className="text-sm text-muted-foreground">Active Tournaments</div>
            </div>
            <div className="text-center p-4 surface-card" data-testid="stat-players">
              <div className="text-2xl md:text-3xl font-bold text-white">50K+</div>
              <div className="text-sm text-muted-foreground">Players</div>
            </div>
            <div className="text-center p-4 surface-card" data-testid="stat-prizes">
              <div className="text-2xl md:text-3xl font-bold gradient-text">$1M+</div>
              <div className="text-sm text-muted-foreground">Prizes Paid</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Games Grid */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-white">Select Your Game</h2>
            <Link href="/play" className="text-primary hover:text-primary/80 text-sm font-medium flex items-center gap-1">
              View All Games <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {FEATURED_GAMES.map((game, index) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/play?game=${game.id}`}>
                  <div 
                    className="group relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer surface-card"
                    data-testid={`card-game-${game.id}`}
                  >
                    <img 
                      src={game.imageUrl} 
                      alt={game.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <h3 className="text-sm font-semibold text-white leading-tight">{game.name}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{game.category}</p>
                    </div>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                        <Gamepad2 className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">1. Create Account</h3>
              <p className="text-muted-foreground text-sm">Sign up and link your gaming accounts to verify your identity</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Gamepad2 className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">2. Find a Match</h3>
              <p className="text-muted-foreground text-sm">Challenge players or join tournaments in your favorite games</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">3. Win Cash</h3>
              <p className="text-muted-foreground text-sm">Beat your opponents and withdraw your winnings instantly</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 mb-8">
        <div className="max-w-4xl mx-auto text-center surface-card p-12 rounded-2xl">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Compete?</h2>
          <p className="text-muted-foreground mb-8">Join thousands of players winning real money every day</p>
          <Link href="/play">
            <Button size="lg" className="gradient-btn px-12 h-14 text-lg" data-testid="button-start-playing">
              Start Playing Now
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
