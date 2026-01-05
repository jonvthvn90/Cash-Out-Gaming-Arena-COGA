// News Aggregator - Fetches esports news from RSS feeds
// Sources: IGN, PC Gamer, Esports.gg, Esports Insider

import Parser from 'rss-parser';

const parser = new Parser({
  timeout: 10000,
  headers: {
    'User-Agent': 'Cash Out Gaming Arena/1.0'
  }
});

export interface AggregatedNewsItem {
  title: string;
  link: string;
  pubDate: string;
  content: string;
  source: string;
  imageUrl?: string;
}

const NEWS_FEEDS = [
  { url: 'http://feeds.ign.com/ign/all', source: 'IGN' },
  { url: 'https://www.pcgamer.com/rss', source: 'PC Gamer' },
  { url: 'https://esports.gg/news/feed', source: 'Esports.gg' },
  { url: 'https://esportsinsider.com/feed', source: 'Esports Insider' },
];

let cachedNews: AggregatedNewsItem[] = [];
let lastFetchTime = 0;
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

// Start hourly refresh scheduler
export function startNewsScheduler() {
  console.log('[NewsAggregator] Starting hourly news refresh scheduler...');
  
  // Initial fetch
  getAggregatedNews(true).catch(err => console.error('[NewsAggregator] Initial fetch error:', err));
  
  // Refresh every hour
  setInterval(() => {
    console.log('[NewsAggregator] Running scheduled hourly news refresh...');
    getAggregatedNews(true).catch(err => console.error('[NewsAggregator] Scheduled fetch error:', err));
  }, CACHE_DURATION);
}

function extractImageFromContent(content: string): string | undefined {
  const imgMatch = content?.match(/<img[^>]+src=["']([^"']+)["']/i);
  return imgMatch?.[1];
}

async function fetchFeed(feedConfig: { url: string; source: string }): Promise<AggregatedNewsItem[]> {
  try {
    const feed = await parser.parseURL(feedConfig.url);
    return (feed.items || []).slice(0, 10).map(item => ({
      title: item.title || 'Untitled',
      link: item.link || '',
      pubDate: item.pubDate || new Date().toISOString(),
      content: item.contentSnippet || item.content?.substring(0, 300) || '',
      source: feedConfig.source,
      imageUrl: item.enclosure?.url || extractImageFromContent(item.content || '') || undefined,
    }));
  } catch (error) {
    console.error(`Failed to fetch ${feedConfig.source} feed:`, error);
    return [];
  }
}

export async function getAggregatedNews(forceRefresh = false): Promise<AggregatedNewsItem[]> {
  const now = Date.now();
  
  if (!forceRefresh && cachedNews.length > 0 && (now - lastFetchTime) < CACHE_DURATION) {
    return cachedNews;
  }

  console.log('Fetching news from RSS feeds...');
  
  const feedPromises = NEWS_FEEDS.map(feed => fetchFeed(feed));
  const results = await Promise.all(feedPromises);
  
  // Flatten and sort by date
  const allNews = results.flat().sort((a, b) => {
    return new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime();
  });

  cachedNews = allNews;
  lastFetchTime = now;
  
  console.log(`Fetched ${allNews.length} news items from ${NEWS_FEEDS.length} sources`);
  
  return allNews;
}

export async function getNewsBySource(source: string): Promise<AggregatedNewsItem[]> {
  const allNews = await getAggregatedNews();
  return allNews.filter(item => item.source.toLowerCase() === source.toLowerCase());
}
