import { useMatches } from "@/hooks/use-matches";
import { useNews } from "@/hooks/use-news";
import { MatchCard } from "@/components/MatchCard";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, Flame, Trophy, Newspaper } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { data: matches, isLoading: matchesLoading } = useMatches();
  const { data: news, isLoading: newsLoading } = useNews();

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 border-b border-white/5 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1920&q=80')] bg-cover bg-center opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        
        <div className="relative max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-black text-white mb-6 tracking-tighter uppercase">
              Compete. <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Win.</span> Earn.
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 font-light">
              The ultimate platform for competitive gaming. Challenge players, enter tournaments, and win real cash prizes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/play">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-black font-bold text-lg px-8 h-14 w-full sm:w-auto">
                  Play Now <Flame className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/tournaments">
                <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 font-bold text-lg px-8 h-14 w-full sm:w-auto">
                  View Tournaments <Trophy className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Matches */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-primary rounded-full" />
            <h2 className="text-2xl font-display font-bold text-white">Live Matches</h2>
          </div>
          <Link href="/play" className="text-primary hover:text-primary/80 font-mono text-sm flex items-center">
            View All <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {matchesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-64 bg-card/50 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <motion.div 
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {matches?.slice(0, 4).map((match) => (
              <motion.div key={match.id} variants={item}>
                <MatchCard match={match} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      {/* Latest News */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-card/30 rounded-3xl border border-white/5 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-secondary rounded-full" />
            <h2 className="text-2xl font-display font-bold text-white">Latest News</h2>
          </div>
          <Link href="/news" className="text-secondary hover:text-secondary/80 font-mono text-sm flex items-center">
            Read More <Newspaper className="w-4 h-4 ml-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {newsLoading ? (
            [1, 2, 3].map((i) => <div key={i} className="h-48 bg-card/50 animate-pulse rounded-xl" />)
          ) : (
            news?.map((item) => (
              <Link key={item.id} href={`/news/${item.id}`} className="group cursor-pointer">
                <div className="relative h-48 rounded-xl overflow-hidden mb-4">
                  {/* Decorative Unsplash Image Comment */}
                  {/* gaming news thumbnail */}
                  <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute top-2 left-2">
                    <span className="px-2 py-1 bg-black/70 backdrop-blur text-xs font-bold text-white rounded uppercase">
                      {item.category}
                    </span>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-secondary transition-colors line-clamp-2">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                  {item.excerpt}
                </p>
                <div className="text-xs text-muted-foreground font-mono">
                  {new Date(item.date).toLocaleDateString()} • {item.author}
                </div>
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
