import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  BookOpen, ExternalLink, Image, 
  MessageCircle, Heart, Calendar
} from "lucide-react";
import { SiInstagram } from "react-icons/si";

interface BlogPost {
  id: number;
  title: string;
  content: string;
  imageUrl?: string;
  source: string;
  isMeme?: boolean;
  publishedAt: string;
  link?: string;
}

export default function BlogPage() {
  const { data: posts, isLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/news"]
  });

  const instagramHandle = "CashOutGamin";
  const instagramUrl = `https://www.instagram.com/${instagramHandle}`;

  const blogPosts = posts?.filter(p => !p.isMeme) || [];
  const memePosts = posts?.filter(p => p.isMeme) || [];

  if (isLoading) {
    return (
      <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-10 w-48 bg-white/10 rounded" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 bg-white/5 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <BookOpen className="w-10 h-10 text-primary" />
          Blog & Community
        </h1>
        <p className="text-muted-foreground">
          Gaming news, memes, and updates from Cash Out Gaming Arena
        </p>
      </div>

      <Card className="bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-primary/10 border-white/10 mb-8">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-shrink-0">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-500 via-purple-500 to-yellow-500 p-0.5">
                <div className="w-full h-full rounded-full bg-card flex items-center justify-center">
                  <SiInstagram className="w-10 h-10 text-pink-500" />
                </div>
              </div>
            </div>
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-bold text-white mb-2">Follow Us on Instagram</h2>
              <p className="text-muted-foreground mb-4">
                Get the latest gaming memes, tournament updates, and community highlights
              </p>
              <div className="flex items-center justify-center md:justify-start gap-4 text-sm text-muted-foreground mb-4 flex-wrap">
                <span className="flex items-center gap-1">
                  <Image className="w-4 h-4" />
                  Posts daily
                </span>
                <span className="flex items-center gap-1">
                  <Heart className="w-4 h-4" />
                  Gaming memes
                </span>
                <span className="flex items-center gap-1">
                  <MessageCircle className="w-4 h-4" />
                  Community
                </span>
              </div>
              <Button 
                asChild
                className="bg-gradient-to-r from-pink-500 to-purple-500"
              >
                <a 
                  href={instagramUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  data-testid="link-instagram"
                >
                  <SiInstagram className="w-4 h-4 mr-2" />
                  @{instagramHandle}
                  <ExternalLink className="w-4 h-4 ml-2" />
                </a>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <SiInstagram className="w-5 h-5 text-pink-500" />
          <h3 className="text-xl font-bold text-white">Latest from @{instagramHandle}</h3>
        </div>
        <div className="rounded-lg bg-white/5 border border-white/10 p-4 overflow-hidden">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <a
                key={i}
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="aspect-square rounded-lg bg-gradient-to-br from-pink-500/20 to-purple-500/20 border border-white/10 hover-elevate flex items-center justify-center group overflow-hidden"
                data-testid={`instagram-placeholder-${i}`}
              >
                <div className="text-center p-2">
                  <SiInstagram className="w-8 h-8 text-pink-500/50 mx-auto mb-2 group-hover:text-pink-500 transition-colors" />
                  <span className="text-xs text-muted-foreground group-hover:text-white transition-colors">View on Instagram</span>
                </div>
              </a>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-white/10 text-center">
            <Button 
              asChild
              variant="outline"
              className="border-pink-500/50 text-pink-400 hover:bg-pink-500/20"
            >
              <a 
                href={instagramUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                data-testid="link-instagram-feed"
              >
                <SiInstagram className="w-4 h-4 mr-2" />
                See all posts on Instagram
                <ExternalLink className="w-4 h-4 ml-2" />
              </a>
            </Button>
            <p className="text-xs text-muted-foreground mt-2">
              Follow @{instagramHandle} for daily gaming content
            </p>
          </div>
        </div>
      </div>

      {memePosts.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <Image className="w-6 h-6 text-primary" />
            Gaming Memes
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {memePosts.map((post) => (
              <a
                key={post.id}
                href={post.link || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="block group"
                data-testid={`card-meme-${post.id}`}
              >
                <Card className="bg-card/50 border-white/10 overflow-hidden hover:border-primary/50 transition-all">
                  {post.imageUrl && (
                    <div className="aspect-square bg-white/5 relative overflow-hidden">
                      <img 
                        src={post.imageUrl} 
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="bg-black/60 backdrop-blur-sm rounded-full p-2">
                          <ExternalLink className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    </div>
                  )}
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-white mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">{post.content}</p>
                    <div className="flex items-center justify-between gap-2 mt-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(post.publishedAt).toLocaleDateString()}
                      </span>
                      <span className="text-primary flex items-center gap-1">
                        Read <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </a>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-primary" />
          Latest Blog Posts
        </h2>
        
        {blogPosts.length === 0 ? (
          <Card className="bg-card/50 border-white/10 p-8 text-center">
            <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No blog posts yet. Check back soon!</p>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {blogPosts.map((post) => (
              <a
                key={post.id}
                href={post.link || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="block group"
                data-testid={`card-blog-${post.id}`}
              >
                <Card className="bg-card/50 border-white/10 overflow-hidden hover:border-primary/50 transition-all h-full">
                  <div className="flex flex-col md:flex-row h-full">
                    {post.imageUrl && (
                      <div className="md:w-48 h-48 md:h-auto flex-shrink-0 bg-white/5 relative overflow-hidden">
                        <img 
                          src={post.imageUrl} 
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="bg-black/60 backdrop-blur-sm rounded-full p-2">
                            <ExternalLink className="w-4 h-4 text-white" />
                          </div>
                        </div>
                      </div>
                    )}
                    <CardContent className="p-6 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge variant="outline" className="text-xs">{post.source}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(post.publishedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-primary transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-3 flex-1">{post.content}</p>
                      <div className="flex items-center gap-1 mt-4 text-sm text-primary">
                        Read full article <ExternalLink className="w-4 h-4" />
                      </div>
                    </CardContent>
                  </div>
                </Card>
              </a>
            ))}
          </div>
        )}
      </section>

      <Separator className="my-12 bg-white/10" />

      <section>
        <h2 className="text-2xl font-bold text-white mb-6">Quick Links</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Button 
            variant="outline" 
            className="h-auto py-4 flex-col gap-2"
            asChild
          >
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer">
              <SiInstagram className="w-6 h-6 text-pink-500" />
              <span>Instagram</span>
            </a>
          </Button>
          <Button 
            variant="outline" 
            className="h-auto py-4 flex-col gap-2"
            asChild
          >
            <a href="https://twitter.com/CashOutGamin" target="_blank" rel="noopener noreferrer">
              <span className="text-xl">X</span>
              <span>Twitter/X</span>
            </a>
          </Button>
          <Button 
            variant="outline" 
            className="h-auto py-4 flex-col gap-2"
            asChild
          >
            <a href="https://discord.gg/cashoutgaming" target="_blank" rel="noopener noreferrer">
              <MessageCircle className="w-6 h-6 text-indigo-400" />
              <span>Discord</span>
            </a>
          </Button>
          <Button 
            variant="outline" 
            className="h-auto py-4 flex-col gap-2"
            asChild
          >
            <a href="https://twitch.tv/CashOutGaming" target="_blank" rel="noopener noreferrer">
              <span className="text-purple-500 font-bold">Twitch</span>
              <span>Live Streams</span>
            </a>
          </Button>
        </div>
      </section>
    </div>
  );
}
