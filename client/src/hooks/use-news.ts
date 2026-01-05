import { useQuery } from "@tanstack/react-query";

export interface NewsItem {
  id: number;
  title: string;
  excerpt: string;
  content?: string;
  category: string;
  imageUrl: string;
  date: string;
  author: string;
  link?: string;
  source?: string;
  publishedAt?: string;
}

const MOCK_NEWS: NewsItem[] = [
  {
    id: 1,
    title: "New Season Update: Meta Changes Explained",
    excerpt: "The latest patch brings significant nerfs to the dominant assault rifles and buffs to movement speed.",
    category: "Game Updates",
    imageUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=60",
    date: new Date().toISOString(),
    author: "EsportsDaily"
  },
  {
    id: 2,
    title: "Championship Finals: Who Will Take the Crown?",
    excerpt: "Top teams are gearing up for the biggest event of the year. Here is our prediction.",
    category: "Esports",
    imageUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&auto=format&fit=crop&q=60",
    date: new Date(Date.now() - 86400000).toISOString(),
    author: "ProAnalyst"
  },
  {
    id: 3,
    title: "Best Loadouts for Ranked Play",
    excerpt: "Climb the ladder faster with these optimized setups for every role.",
    category: "Guides",
    imageUrl: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&auto=format&fit=crop&q=60",
    date: new Date(Date.now() - 172800000).toISOString(),
    author: "RankedGrinder"
  }
];

export function useNews() {
  return useQuery({
    queryKey: ["/api/news"],
    queryFn: async () => {
      try {
        const res = await fetch("/api/news");
        if (!res.ok) return MOCK_NEWS;
        return await res.json();
      } catch {
        return MOCK_NEWS;
      }
    }
  });
}
