// Game Stats Service - Fetches player/match stats from various APIs
// Supports: PandaScore (esports), Brawl Stars API (Supercell), NBA2KAPI, FC25 API

import { SUPPORTED_GAMES, getGameById } from './gameConfig';

export interface PlayerStats {
  playerId: string;
  playerName: string;
  gameId: string;
  stats: Record<string, any>;
  lastUpdated: string;
}

export interface LiveMatch {
  matchId: string;
  gameId: string;
  status: 'upcoming' | 'live' | 'completed';
  teams: { name: string; score?: number }[];
  streamUrl?: string;
  startTime: string;
}

// Cache for API responses
const statsCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getCached<T>(key: string): T | null {
  const cached = statsCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data as T;
  }
  return null;
}

function setCache(key: string, data: any): void {
  statsCache.set(key, { data, timestamp: Date.now() });
}

// PandaScore API (requires API key)
const PANDASCORE_BASE = 'https://api.pandascore.co';

async function fetchPandaScore(endpoint: string): Promise<any> {
  const apiKey = process.env.PANDASCORE_API_KEY;
  if (!apiKey) {
    console.warn('PANDASCORE_API_KEY not configured');
    return null;
  }

  const cacheKey = `pandascore:${endpoint}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const response = await fetch(`${PANDASCORE_BASE}${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      console.error(`PandaScore API error: ${response.status}`);
      return null;
    }

    const data = await response.json();
    setCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('PandaScore fetch error:', error);
    return null;
  }
}

// Brawl Stars API (Supercell official)
const BRAWLSTARS_BASE = 'https://api.brawlstars.com/v1';

async function fetchBrawlStars(endpoint: string): Promise<any> {
  const apiKey = process.env.BRAWLSTARS_API_KEY;
  if (!apiKey) {
    console.warn('BRAWLSTARS_API_KEY not configured');
    return null;
  }

  const cacheKey = `brawlstars:${endpoint}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const response = await fetch(`${BRAWLSTARS_BASE}${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      console.error(`Brawl Stars API error: ${response.status}`);
      return null;
    }

    const data = await response.json();
    setCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Brawl Stars fetch error:', error);
    return null;
  }
}

// Game-specific stats fetchers
export async function getUpcomingMatches(gameId: string): Promise<LiveMatch[]> {
  const game = getGameById(gameId);
  if (!game || !game.apiAvailable) {
    return [];
  }

  if (game.apiProvider === 'PandaScore') {
    const gameSlug = getPandaScoreSlug(gameId);
    if (!gameSlug) return [];

    const data = await fetchPandaScore(`/${gameSlug}/matches/upcoming?per_page=10`);
    if (!data) return [];

    return data.map((match: any) => ({
      matchId: String(match.id),
      gameId,
      status: 'upcoming' as const,
      teams: match.opponents?.map((o: any) => ({
        name: o.opponent?.name || 'TBD',
        score: 0
      })) || [],
      streamUrl: match.streams_list?.[0]?.raw_url,
      startTime: match.scheduled_at || new Date().toISOString()
    }));
  }

  return [];
}

export async function getLiveMatches(gameId: string): Promise<LiveMatch[]> {
  const game = getGameById(gameId);
  if (!game || !game.apiAvailable) {
    return [];
  }

  if (game.apiProvider === 'PandaScore') {
    const gameSlug = getPandaScoreSlug(gameId);
    if (!gameSlug) return [];

    const data = await fetchPandaScore(`/${gameSlug}/matches/running?per_page=10`);
    if (!data) return [];

    return data.map((match: any) => ({
      matchId: String(match.id),
      gameId,
      status: 'live' as const,
      teams: match.opponents?.map((o: any) => ({
        name: o.opponent?.name || 'TBD',
        score: match.results?.find((r: any) => r.team_id === o.opponent?.id)?.score || 0
      })) || [],
      streamUrl: match.streams_list?.[0]?.raw_url,
      startTime: match.begin_at || new Date().toISOString()
    }));
  }

  return [];
}

export async function getBrawlStarsPlayer(playerTag: string): Promise<PlayerStats | null> {
  const encodedTag = encodeURIComponent(playerTag);
  const data = await fetchBrawlStars(`/players/${encodedTag}`);
  if (!data) return null;

  return {
    playerId: data.tag,
    playerName: data.name,
    gameId: 'brawlstars',
    stats: {
      trophies: data.trophies,
      highestTrophies: data.highestTrophies,
      expLevel: data.expLevel,
      victories3v3: data['3vs3Victories'],
      soloVictories: data.soloVictories,
      duoVictories: data.duoVictories,
      club: data.club?.name,
      brawlersUnlocked: data.brawlers?.length || 0
    },
    lastUpdated: new Date().toISOString()
  };
}

export async function getGameTournaments(gameId: string): Promise<any[]> {
  const game = getGameById(gameId);
  if (!game || game.apiProvider !== 'PandaScore') {
    return [];
  }

  const gameSlug = getPandaScoreSlug(gameId);
  if (!gameSlug) return [];

  const data = await fetchPandaScore(`/${gameSlug}/tournaments/upcoming?per_page=10`);
  return data || [];
}

// Helper to map our game IDs to PandaScore slugs
function getPandaScoreSlug(gameId: string): string | null {
  const slugMap: Record<string, string> = {
    'lol': 'lol',
    'cs2': 'csgo', // PandaScore still uses csgo slug
    'dota2': 'dota2',
    'valorant': 'valorant',
    'cod': 'codmw',
    'warzone': 'codmw',
    'pubg': 'pubg',
    'rocketleague': 'rl',
    'rainbow6': 'r6siege'
  };
  return slugMap[gameId] || null;
}

// NBA 2K API (nba2kapi.com) - Player ratings and stats
const NBA2K_BASE = 'https://api.nba2kdb.com';

async function fetchNBA2K(endpoint: string): Promise<any> {
  const apiKey = process.env.NBA2K_API_KEY;
  const cacheKey = `nba2k:${endpoint}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const headers: Record<string, string> = { 'Accept': 'application/json' };
    if (apiKey) headers['X-API-Key'] = apiKey;
    
    const response = await fetch(`${NBA2K_BASE}${endpoint}`, { headers });
    if (!response.ok) return null;
    
    const data = await response.json();
    setCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('NBA 2K API error:', error);
    return null;
  }
}

export async function getNBA2KPlayer(slug: string): Promise<PlayerStats | null> {
  const data = await fetchNBA2K(`/players/slug/${slug}`);
  if (!data) return null;

  return {
    playerId: data.id || slug,
    playerName: data.name || slug,
    gameId: 'nba2k',
    stats: {
      overall: data.overall,
      position: data.position,
      team: data.team,
      attributes: data.attributes
    },
    lastUpdated: new Date().toISOString()
  };
}

// EA FC Player API (Community API)
const EAFC_BASE = 'https://api.msmc.cc/api/fc25';

async function fetchEAFC(endpoint: string): Promise<any> {
  const cacheKey = `eafc:${endpoint}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const response = await fetch(`${EAFC_BASE}${endpoint}`, {
      headers: { 'Accept': 'application/json' }
    });
    if (!response.ok) return null;
    
    const data = await response.json();
    setCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('EA FC API error:', error);
    return null;
  }
}

export async function getEAFCPlayer(name: string): Promise<PlayerStats | null> {
  const encodedName = encodeURIComponent(name);
  const data = await fetchEAFC(`/player/name/${encodedName}`);
  if (!data) return null;

  return {
    playerId: data.id || name,
    playerName: data.name || name,
    gameId: 'eafc',
    stats: {
      overall: data.rating || data.overall,
      position: data.position,
      club: data.club,
      nation: data.nation,
      pace: data.pace,
      shooting: data.shooting,
      passing: data.passing,
      dribbling: data.dribbling,
      defending: data.defending,
      physical: data.physical
    },
    lastUpdated: new Date().toISOString()
  };
}

// Marvel Rivals API (Community API at marvelrivalsapi.com)
const MARVELRIVALS_BASE = 'https://marvelrivalsapi.com/api/v1';

async function fetchMarvelRivals(endpoint: string): Promise<any> {
  const apiKey = process.env.MARVELRIVALS_API_KEY;
  const cacheKey = `marvelrivals:${endpoint}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const headers: Record<string, string> = { 'Accept': 'application/json' };
    if (apiKey) headers['x-api-key'] = apiKey;
    
    const response = await fetch(`${MARVELRIVALS_BASE}${endpoint}`, { headers });
    if (!response.ok) {
      console.error(`Marvel Rivals API error: ${response.status}`);
      return null;
    }
    
    const data = await response.json();
    setCache(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Marvel Rivals API error:', error);
    return null;
  }
}

export async function getMarvelRivalsPlayer(username: string): Promise<PlayerStats | null> {
  const encodedName = encodeURIComponent(username);
  const data = await fetchMarvelRivals(`/player/${encodedName}`);
  if (!data) return null;

  return {
    playerId: data.uid?.toString() || username,
    playerName: data.name || username,
    gameId: 'marvelrivals',
    stats: {
      level: data.player?.level,
      rank: data.player?.rank?.rank,
      rankScore: data.player?.info?.rank_game_season?.['1001001']?.rank_score,
      wins: data.player?.info?.rank_game_season?.['1001001']?.win_count,
      completedAchievements: data.player?.info?.completed_achievements,
      platform: data.player?.info?.login_os,
      playerIcon: data.player?.icon?.player_icon
    },
    lastUpdated: new Date().toISOString()
  };
}

export async function getMarvelRivalsHeroes(): Promise<any[]> {
  const data = await fetchMarvelRivals('/heroes');
  return data || [];
}

export async function getMarvelRivalsMatchHistory(username: string): Promise<any[]> {
  const encodedName = encodeURIComponent(username);
  const data = await fetchMarvelRivals(`/player/${encodedName}/match-history`);
  return data?.matches || [];
}

// Get all supported games info
export function getSupportedGames() {
  return SUPPORTED_GAMES;
}

// Check API status for a game
export function getApiStatus(gameId: string): { available: boolean; provider: string | null } {
  const game = getGameById(gameId);
  if (!game) {
    return { available: false, provider: null };
  }
  return { available: game.apiAvailable, provider: game.apiProvider };
}
