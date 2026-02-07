# Cash Out Gaming Arena - Fullstack Esports Platform

## Core Design & Theme
- **Branding**: Renamed to "Cash Out Gaming Arena".
- **Theme**: Dark competitive esports aesthetic.
- **Accents**: Neon green and electric purple.
- **Vibe**: Professional, high-stakes gaming environment.

## Features
- **Meme/Blog Feed**: A dedicated section on the home page for gaming memes and community blog posts.
- **1v1 Matches**: Real-time matchmaking with wagering support.
- **Tournaments**: Structured competitive events with prize pools.
- **Betting System**: Viewers can place bets on matches and tournaments.
- **Twitch Integration**: Players and tournaments can link Twitch streams for live viewing.
- **Forum**: Community discussion board with categories and threads.
- **Chat**: Global and room-based chat for matchmaking and socializing.
- **News Aggregation**: RSS feeds from IGN, PC Gamer, Esports.gg, and Esports Insider.
- **Live Game Stats**: Real-time match/tournament data for 18 games via PandaScore, Brawl Stars, and Marvel Rivals APIs.
- **Competition Rules**: Structured rulebook system for 4 organizers (1v1Me, Players Lounge, Repeat.gg, Checkmate Gaming).
- **Esports Sites Directory**: Repository of competition platforms (GamerSaloon, etc.) with referral links, game listings, and detailed platform info at /compete.

## Supported Games (18 Total)
| Game | API Status | Provider |
|------|-----------|----------|
| League of Legends | Available | PandaScore |
| Counter-Strike 2 | Available | PandaScore |
| Dota 2 | Available | PandaScore |
| Valorant | Available | PandaScore |
| Rocket League | Available | PandaScore |
| Call of Duty | Available | PandaScore |
| PUBG | Available | PandaScore |
| Warzone | Available | PandaScore |
| Brawl Stars | Available | Supercell API |
| Madden NFL | Available | SportsDataIO |
| NBA 2K | Available | NBA2KAPI |
| EA FC | Available | FC25 Community API |
| Marvel Rivals | Available | MarvelRivalsAPI |
| MLB The Show | Screenshot/Twitch | None |
| Street Fighter 6 | Screenshot/Twitch | None |
| Mortal Kombat 1 | Screenshot/Twitch | None |
| Fortnite | Screenshot/Twitch | None |
| Battlefield 6 | Screenshot/Twitch | None |

## Implementation Details
- **Backend**: Express + Drizzle ORM + PostgreSQL.
- **Auth**: Replit Auth with session persistence.
- **Real-time**: Polling for chat and live match updates.
- **Streaming**: Embedded Twitch players via `twitchUrl` fields.
- **Betting**: `bets` table tracking user predictions and amounts.
- **Payments**: PayPal and Stripe (with Cash App Pay) integration for deposits/withdrawals.
- **Game Platforms**: Profile linking for PSN, Xbox, Steam, Epic, Riot, Activision IDs.
- **Wallet**: User balance system for wagers and tournament entry fees.
- **Platform Fees**: $0.50 fee per match/tournament entry, automatically deducted from wallet.
- **Game Stats Service**: Cached API fetching (5-min TTL) for live matches, upcoming tournaments.
- **Competition Rules**: JSONB schema for eligibility, match settings, scoring, disputes, prizes.
- **Challenges**: Solo high score competitions where players compete for kills/XP/points in a time window.
- **Dynamic Prize Pools**: Tournament and challenge prize pools grow from entry fees (minus platform fee).

## API Keys Needed
- `PANDASCORE_API_KEY`: For esports data (LoL, CS2, Valorant, etc.)
- `BRAWLSTARS_API_KEY`: For Brawl Stars player stats
- `MARVELRIVALS_API_KEY`: For Marvel Rivals player stats (optional, from marvelrivalsapi.com)
