import { useNews, NewsItem } from "@/hooks/use-news";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";

export default function News() {
  const { data: news, isLoading } = useNews();

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <h1 className="text-4xl font-display font-bold text-white mb-10 border-b border-white/10 pb-4">
        Esports News
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
          <div className="col-span-full">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-80 bg-white/5 rounded-2xl animate-pulse" />
              ))}
            </div>
          </div>
        ) : (
          news?.map((item: NewsItem) => (
            <a 
              key={item.id} 
              href={item.link || "#"} 
              target="_blank"
              rel="noopener noreferrer"
              className="group block h-full cursor-pointer"
              data-testid={`card-news-${item.id}`}
            >
              <article className="flex flex-col h-full bg-card/40 rounded-2xl overflow-hidden border border-white/5 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
                <div className="relative h-56 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
                  <img 
                    src={item.imageUrl} 
                    alt={item.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                  />
                  <div className="absolute top-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-black/60 backdrop-blur-sm rounded-full p-2">
                      <ExternalLink className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="absolute bottom-4 left-4 z-20">
                    <Badge className="bg-primary text-black font-bold mb-2">
                      {item.source || item.category || "News"}
                    </Badge>
                    <div className="text-xs text-gray-300">
                      {new Date(item.publishedAt || item.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h2 className="text-xl font-bold text-white mb-3 group-hover:text-primary transition-colors line-clamp-2">
                    {item.title}
                  </h2>
                  <p className="text-muted-foreground text-sm line-clamp-3 mb-4 flex-1">
                    {item.content || item.excerpt}
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="font-mono">{item.source || item.author}</span>
                    <span className="flex items-center gap-1 text-primary">
                      Read more <ExternalLink className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </article>
            </a>
          ))
        )}
      </div>
    </div>
  );
}
