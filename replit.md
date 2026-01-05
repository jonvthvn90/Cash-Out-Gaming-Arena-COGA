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

## Implementation Details
- **Backend**: Express + Drizzle ORM + PostgreSQL.
- **Auth**: Replit Auth with session persistence.
- **Real-time**: Polling for chat and live match updates.
- **Streaming**: Embedded Twitch players via `twitchUrl` fields.
- **Betting**: `bets` table tracking user predictions and amounts.
- **Payments**: PayPal and Stripe (with Cash App Pay) integration for deposits/withdrawals.
- **Game Platforms**: Profile linking for PSN, Xbox, Steam, Epic, Riot, Activision IDs.
- **Wallet**: User balance system for wagers and tournament entry fees.
