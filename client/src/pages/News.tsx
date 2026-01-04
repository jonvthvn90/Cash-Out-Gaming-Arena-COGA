import { useNews } from "@/hooks/use-news";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export default function News() {
  const { data: news, isLoading } = useNews();

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <h1 className="text-4xl font-display font-bold text-white mb-10 border-b border-white/10 pb-4">
        Esports News
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
          <div>Loading...</div>
        ) : (
          news?.map((item) => (
            <Link key={item.id} href={`/news/${item.id}`} className="group block h-full">
              <article className="flex flex-col h-full bg-card/40 rounded-2xl overflow-hidden border border-white/5 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
                <div className="relative h-56 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
                  <img 
                    src={item.imageUrl} 
                    alt={item.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                  />
                  <div className="absolute bottom-4 left-4 z-20">
                    <Badge className="bg-primary text-black font-bold mb-2">{item.category}</Badge>
                    <div className="text-xs text-gray-300">{new Date(item.date).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h2 className="text-xl font-bold text-white mb-3 group-hover:text-primary transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-muted-foreground text-sm line-clamp-3 mb-4 flex-1">
                    {item.excerpt}
                  </p>
                  <div className="flex items-center text-xs font-mono text-gray-400">
                    <span>By {item.author}</span>
                  </div>
                </div>
              </article>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
