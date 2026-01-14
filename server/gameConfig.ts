// Game Configuration - API availability and metadata for supported games
// Cash Out Gaming Arena

export interface GameConfig {
  id: string;
  name: string;
  category: 'sports' | 'fighting' | 'battle_royale' | 'tactical_shooter' | 'moba' | 'racing' | 'hero_shooter' | 'other';
  platforms: string[];
  apiProvider: string | null;
  apiAvailable: boolean;
  imageUrl: string;
  description: string;
  apiNotes?: string;
  verificationRequired?: ('screenshot' | 'twitch')[];
}

export const SUPPORTED_GAMES: GameConfig[] = [
  // Sports Games - Third-party APIs available
  {
    id: 'madden',
    name: 'Madden NFL',
    category: 'sports',
    platforms: ['PlayStation', 'Xbox', 'PC'],
    apiProvider: 'SportsDataIO',
    apiAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=800',
    description: 'NFL football simulation',
    apiNotes: 'Uses SportsDataIO for real NFL stats, Madden Analytics for game ratings'
  },
  {
    id: 'nba2k',
    name: 'NBA 2K',
    category: 'sports',
    platforms: ['PlayStation', 'Xbox', 'PC', 'Switch'],
    apiProvider: 'NBA2KAPI',
    apiAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800',
    description: 'NBA basketball simulation',
    apiNotes: 'NBA2KAPI.com for player ratings, nba_api for real NBA stats'
  },
  {
    id: 'eafc',
    name: 'EA FC',
    category: 'sports',
    platforms: ['PlayStation', 'Xbox', 'PC', 'Switch'],
    apiProvider: 'FC25API',
    apiAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800',
    description: 'Soccer/Football simulation',
    apiNotes: 'Community API at api.msmc.cc/fc25, FutDB for Ultimate Team'
  },
  {
    id: 'mlbtheshow',
    name: 'MLB The Show',
    category: 'sports',
    platforms: ['PlayStation', 'Xbox', 'Switch'],
    apiProvider: null,
    apiAvailable: false,
    imageUrl: 'https://images.unsplash.com/photo-1566577134770-3d85bb3a9cc4?auto=format&fit=crop&w=800',
    description: 'MLB baseball simulation',
    verificationRequired: ['twitch']
  },
  
  // Fighting Games - No public APIs available
  {
    id: 'streetfighter',
    name: 'Street Fighter 6',
    category: 'fighting',
    platforms: ['PlayStation', 'Xbox', 'PC'],
    apiProvider: null,
    apiAvailable: false,
    imageUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800',
    description: 'Classic fighting game franchise',
    verificationRequired: ['twitch']
  },
  {
    id: 'mortalkombat',
    name: 'Mortal Kombat 1',
    category: 'fighting',
    platforms: ['PlayStation', 'Xbox', 'PC', 'Switch'],
    apiProvider: null,
    apiAvailable: false,
    imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800',
    description: 'Brutal fighting game series',
    verificationRequired: ['twitch']
  },
  
  // Battle Royale Games
  {
    id: 'pubg',
    name: 'PUBG',
    category: 'battle_royale',
    platforms: ['PC', 'PlayStation', 'Xbox', 'Mobile'],
    apiProvider: 'PandaScore',
    apiAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800',
    description: 'Battle royale pioneer'
  },
  {
    id: 'fortnite',
    name: 'Fortnite',
    category: 'battle_royale',
    platforms: ['PC', 'PlayStation', 'Xbox', 'Switch', 'Mobile'],
    apiProvider: null,
    apiAvailable: false,
    imageUrl: 'https://images.unsplash.com/photo-1589241062272-c0a000072dfa?auto=format&fit=crop&w=800',
    description: 'Popular battle royale with building mechanics',
    verificationRequired: ['twitch']
  },
  {
    id: 'warzone',
    name: 'Call of Duty: Warzone',
    category: 'battle_royale',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    apiProvider: 'PandaScore',
    apiAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1593305841991-05c29736ce37?auto=format&fit=crop&w=800',
    description: 'Free-to-play CoD battle royale'
  },
  
  // Tactical Shooters
  {
    id: 'cs2',
    name: 'Counter-Strike 2',
    category: 'tactical_shooter',
    platforms: ['PC'],
    apiProvider: 'PandaScore',
    apiAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800',
    description: 'Legendary tactical shooter'
  },
  {
    id: 'valorant',
    name: 'Valorant',
    category: 'tactical_shooter',
    platforms: ['PC'],
    apiProvider: 'PandaScore',
    apiAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1624138784181-dc7f5b75e52e?auto=format&fit=crop&w=800',
    description: 'Tactical shooter with abilities'
  },
  {
    id: 'cod',
    name: 'Call of Duty Series',
    category: 'tactical_shooter',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    apiProvider: 'PandaScore',
    apiAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1593305841991-05c29736ce37?auto=format&fit=crop&w=800',
    description: 'Annual multiplayer shooter franchise'
  },
  
  // MOBAs
  {
    id: 'dota2',
    name: 'Dota 2',
    category: 'moba',
    platforms: ['PC'],
    apiProvider: 'PandaScore',
    apiAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?auto=format&fit=crop&w=800',
    description: 'Complex MOBA with massive tournaments'
  },
  {
    id: 'lol',
    name: 'League of Legends',
    category: 'moba',
    platforms: ['PC'],
    apiProvider: 'PandaScore',
    apiAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?auto=format&fit=crop&w=800',
    description: 'Most popular MOBA worldwide'
  },
  
  // Other Games
  {
    id: 'rocketleague',
    name: 'Rocket League',
    category: 'racing',
    platforms: ['PC', 'PlayStation', 'Xbox', 'Switch'],
    apiProvider: 'PandaScore',
    apiAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1493711662062-fa541f7f097d?auto=format&fit=crop&w=800',
    description: 'Soccer with rocket-powered cars'
  },
  {
    id: 'brawlstars',
    name: 'Brawl Stars',
    category: 'other',
    platforms: ['Mobile'],
    apiProvider: null,
    apiAvailable: false,
    imageUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800',
    description: 'Mobile team brawler',
    verificationRequired: ['twitch']
  },
  {
    id: 'battlefield6',
    name: 'Battlefield 6',
    category: 'tactical_shooter',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    apiProvider: null,
    apiAvailable: false,
    imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800',
    description: 'Large-scale warfare',
    verificationRequired: ['twitch']
  },
  {
    id: 'rainbow6',
    name: 'Rainbow Six Siege',
    category: 'tactical_shooter',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    apiProvider: 'PandaScore',
    apiAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800',
    description: 'Tactical team-based shooter'
  },
  
  // Hero Shooters
  {
    id: 'marvelrivals',
    name: 'Marvel Rivals',
    category: 'hero_shooter',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    apiProvider: 'MarvelRivalsAPI',
    apiAvailable: true,
    imageUrl: 'https://images.unsplash.com/photo-1608889825103-eb5ed706fc64?auto=format&fit=crop&w=800',
    description: 'Team-based hero shooter featuring Marvel characters',
    apiNotes: 'Community API at marvelrivalsapi.com for player stats, match history, heroes'
  }
];

export function getGameById(id: string): GameConfig | undefined {
  return SUPPORTED_GAMES.find(g => g.id === id);
}

export function getGamesByCategory(category: string): GameConfig[] {
  return SUPPORTED_GAMES.filter(g => g.category === category);
}

export function getGamesWithApiSupport(): GameConfig[] {
  return SUPPORTED_GAMES.filter(g => g.apiAvailable);
}

export function getGamesRequiringVerification(): GameConfig[] {
  return SUPPORTED_GAMES.filter(g => g.verificationRequired && g.verificationRequired.length > 0);
}
