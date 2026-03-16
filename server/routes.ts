import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { z } from "zod";
import { db } from "./db";
import * as schema from "@shared/schema";
import { eq, sql, and } from "drizzle-orm";
import { createPaypalOrder, capturePaypalOrder, loadPaypalDefault } from "./paypal";
import { stripeService } from "./stripeService";
import { getStripePublishableKey } from "./stripeClient";
import { getAggregatedNews, getNewsBySource } from "./newsAggregator";
import { getSupportedGames, getApiStatus, getUpcomingMatches, getLiveMatches, getGameTournaments, getBrawlStarsPlayer, getNBA2KPlayer, getEAFCPlayer, getMarvelRivalsPlayer, getMarvelRivalsHeroes, getMarvelRivalsMatchHistory } from "./gameStatsService";
import { COMPETITION_RULES } from "./competitionRulesSeed";
import { ESPORTS_SITES } from "./esportsSitesSeed";
import { SUPPORTED_GAMES, getGameById } from "./gameConfig";
import { startTournamentScheduler } from "./tournamentScheduler";
import { startNewsScheduler } from "./newsAggregator";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { 
  fetchPlayerStats, 
  getPlayerStatsForGame, 
  verifyLinkedAccountHasStats,
  captureMatchStartSnapshot,
  captureMatchEndSnapshot,
  determineMatchWinner,
  processMatchPayout,
  startStatsPolling,
  isGameSupported,
  getGameConfigId
} from "./statsTrackingService";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);
  registerObjectStorageRoutes(app);

  // Games
  app.get(api.games.list.path, async (req, res) => {
    const games = await storage.getGames();
    res.json(games);
  });

  app.get(api.games.get.path, async (req, res) => {
    const game = await storage.getGame(Number(req.params.id));
    if (!game) return res.status(404).json({ message: "Game not found" });
    res.json(game);
  });

  // Matches
  app.get(api.matches.list.path, async (req, res) => {
    const matches = await storage.getMatches();
    res.json(matches);
  });

  app.post(api.matches.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.matches.create.input.parse(req.body);
      const user = req.user as any;
      const userId = user.claims?.sub || user.id;
      
      // Platform fee: 50 cents per entry
      const PLATFORM_FEE = 50; // 50 cents
      const profile = await storage.getUserProfile(userId);
      const currentBalance = profile?.balance || 0;
      
      if (currentBalance < PLATFORM_FEE) {
        return res.status(400).json({ message: "Insufficient balance. Need $0.50 platform fee." });
      }
      
      // Deduct platform fee
      await storage.updateUserProfile(userId, { balance: currentBalance - PLATFORM_FEE });
      await storage.createTransaction({
        userId,
        type: 'platform_fee',
        amount: PLATFORM_FEE,
        status: 'completed',
        description: 'Match creation fee'
      });
      
      const match = await storage.createMatch({
        ...input,
        gameId: input.gameId, 
        player1Id: userId,
        status: 'open'
      });
      res.status(201).json(match);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.post(api.matches.join.path, isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const userId = user.claims?.sub || user.id;
    try {
      // Platform fee: 50 cents per entry
      const PLATFORM_FEE = 50; // 50 cents
      const profile = await storage.getUserProfile(userId);
      const currentBalance = profile?.balance || 0;
      
      if (currentBalance < PLATFORM_FEE) {
        return res.status(400).json({ message: "Insufficient balance. Need $0.50 platform fee." });
      }
      
      // Deduct platform fee
      await storage.updateUserProfile(userId, { balance: currentBalance - PLATFORM_FEE });
      await storage.createTransaction({
        userId,
        type: 'platform_fee',
        amount: PLATFORM_FEE,
        status: 'completed',
        description: 'Match join fee'
      });
      
      const match = await storage.joinMatch(Number(req.params.id), userId);
      if (!match) return res.status(404).json({ message: "Match not found or not open" });
      
      // Capture start snapshots for API-supported games
      const gameConfigId = await getGameConfigId(match.gameId);
      if (gameConfigId && isGameSupported(gameConfigId)) {
        try {
          await captureMatchStartSnapshot(match.id, match.player1Id, gameConfigId);
          await captureMatchStartSnapshot(match.id, userId, gameConfigId);
          console.log(`[Stats] Captured start snapshots for match ${match.id}`);
        } catch (err) {
          console.log(`[Stats] Failed to capture start snapshots: ${err}`);
        }
      }
      
      res.json(match);
    } catch (err) {
      res.status(500).json({ message: "Failed to join match" });
    }
  });

  app.patch(api.matches.updateStream.path, isAuthenticated, async (req, res) => {
    const input = api.matches.updateStream.input.parse(req.body);
    const match = await storage.updateMatchStream(Number(req.params.id), input.twitchUrl);
    res.json(match);
  });

  // Bets
  app.post(api.bets.create.path, isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub || user.id;
      
      const input = api.bets.create.input.parse(req.body);
      
      // Minimum wager is $1 (100 cents)
      const MINIMUM_WAGER = 100;
      if (input.amount < MINIMUM_WAGER) {
        return res.status(400).json({ message: "Minimum wager is $1.00" });
      }
      
      // Validate user has sufficient balance
      const profile = await storage.getUserProfile(userId);
      const currentBalance = profile?.balance || 0;
      
      if (currentBalance < input.amount) {
        return res.status(400).json({ message: "Insufficient balance for this wager" });
      }
      
      // Deduct bet amount from wallet
      await storage.updateUserProfile(userId, { balance: currentBalance - input.amount });
      
      // Create the bet
      const bet = await storage.createBet({
        ...input,
        userId,
      });
      
      // Log transaction
      await storage.createTransaction({
        userId,
        type: 'bet_placed',
        amount: input.amount,
        status: 'completed',
        description: input.matchId ? `Bet on match #${input.matchId}` : `Bet on tournament #${input.tournamentId}`
      });
      
      res.status(201).json(bet);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.bets.list.path, isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const userId = user.claims?.sub || user.id;
    const bets = await storage.getUserBets(userId);
    res.json(bets);
  });

  // Tournaments
  app.get(api.tournaments.list.path, async (req, res) => {
    const user = req.user as any;
    const userId = user?.id;
    
    const tournaments = await storage.getTournaments();
    const games = await storage.getGames();
    const gameMap = new Map(games.map(g => [g.id, g]));
    
    const allParticipants = await db
      .select()
      .from(schema.tournamentParticipants);
    
    const participantCountMap = new Map<number, number>();
    const userJoinedSet = new Set<number>();
    
    for (const p of allParticipants) {
      participantCountMap.set(p.tournamentId, (participantCountMap.get(p.tournamentId) || 0) + 1);
      if (userId && p.userId === userId) {
        userJoinedSet.add(p.tournamentId);
      }
    }
    
    const enrichedTournaments = tournaments.map(t => ({
      ...t,
      game: gameMap.get(t.gameId),
      participantCount: participantCountMap.get(t.id) || 0,
      isJoined: userJoinedSet.has(t.id),
    }));
    
    res.json(enrichedTournaments);
  });

  app.get(api.tournaments.get.path, async (req, res) => {
    const tournament = await storage.getTournament(Number(req.params.id));
    if (!tournament) return res.status(404).json({ message: "Tournament not found" });
    res.json(tournament);
  });

  app.post(api.tournaments.join.path, isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const userId = user.claims?.sub || user.id;
    
    try {
      const tournament = await storage.getTournament(Number(req.params.id));
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      // Check if already joined
      const existingParticipant = await storage.getTournamentParticipant(tournament.id, userId);
      if (existingParticipant) {
        return res.status(400).json({ message: "You have already joined this tournament" });
      }
      
      // Check capacity (max 100 players)
      const participantCount = await storage.getTournamentParticipantCount(tournament.id);
      const maxPlayers = tournament.maxPlayers || 100;
      if (participantCount >= maxPlayers) {
        return res.status(400).json({ message: "Tournament is full (100 players max)" });
      }
      
      // Check join deadline (must finish first match within joinCutoffMinutes of start)
      const now = new Date();
      const startTime = new Date(tournament.startTime);
      const joinCutoffMinutes = tournament.joinCutoffMinutes || 60;
      const joinDeadline = new Date(startTime.getTime() + joinCutoffMinutes * 60 * 1000);
      
      if (now > joinDeadline) {
        return res.status(400).json({ 
          message: "Registration closed. Players must join within 1 hour of tournament start." 
        });
      }
      
      // Entry fee (platform takes $0.50 as fee)
      const entryFee = tournament.entryFee || 250;
      const profile = await storage.getUserProfile(userId);
      const currentBalance = profile?.balance || 0;
      
      if (currentBalance < entryFee) {
        return res.status(400).json({ 
          message: `Insufficient balance. Need $${(entryFee / 100).toFixed(2)} entry fee.` 
        });
      }
      
      // Join tournament
      await storage.joinTournament(Number(req.params.id), userId);
      
      // Capture baseline stats for API-supported games
      // Use gameConfigId if available (string ID), otherwise try to map from numeric gameId
      let tournamentGameConfigId: string | null = tournament.gameConfigId || null;
      if (!tournamentGameConfigId && tournament.gameId) {
        tournamentGameConfigId = await getGameConfigId(tournament.gameId);
        // Persist the resolved gameConfigId for future use
        if (tournamentGameConfigId) {
          await db.update(schema.tournaments)
            .set({ gameConfigId: tournamentGameConfigId })
            .where(eq(schema.tournaments.id, tournament.id));
        }
      }
      
      if (tournamentGameConfigId && isGameSupported(tournamentGameConfigId)) {
        try {
          const baselineStats = await fetchPlayerStats(userId, tournamentGameConfigId);
          if (baselineStats) {
            console.log(`[Tournament] Captured baseline stats for user ${userId} in tournament ${tournament.id}`);
          } else {
            console.log(`[Tournament] No linked account for game ${tournamentGameConfigId}, manual verification required`);
          }
        } catch (err) {
          console.log(`[Tournament] Failed to capture baseline stats: ${err}`);
        }
      }
      
      // Deduct entry fee from user
      await storage.updateUserProfile(userId, { balance: currentBalance - entryFee });
      
      // Log entry fee transaction
      await storage.createTransaction({
        userId,
        type: 'tournament_entry',
        amount: entryFee,
        status: 'completed',
        description: `Tournament entry: ${tournament.name}`
      });
      
      // Calculate prize pool contribution (capped at $80 total)
      const currentPrizePool = tournament.prizePoolCurrent || tournament.prizePoolBase || 500;
      const prizePoolCap = tournament.prizePoolCap || 8000;
      const entryContribution = tournament.entryContribution || 75;
      
      // How much room is left in prize pool?
      const roomInPool = Math.max(0, prizePoolCap - currentPrizePool);
      const contributionToPool = Math.min(entryContribution, roomInPool);
      const surplusToReserve = entryContribution - contributionToPool;
      
      // Update tournament prize pool
      const newPrizePool = currentPrizePool + contributionToPool;
      await db.update(schema.tournaments)
        .set({ 
          prizePoolCurrent: newPrizePool,
          prizePool: newPrizePool
        })
        .where(eq(schema.tournaments.id, tournament.id));
      
      // Add surplus to platform reserve for recycling
      if (surplusToReserve > 0) {
        await db.update(schema.platformReserve)
          .set({ 
            balance: sql`balance + ${surplusToReserve}`,
            totalDeposited: sql`total_deposited + ${surplusToReserve}`
          })
          .where(eq(schema.platformReserve.id, 1));
        
        // Log to finance ledger
        await db.insert(schema.tournamentFinanceLedger).values({
          tournamentId: tournament.id,
          type: 'surplus_to_reserve',
          amount: surplusToReserve,
          description: 'Entry contribution surplus recycled to platform reserve'
        });
      }
      
      // Log contribution to finance ledger
      if (contributionToPool > 0) {
        await db.insert(schema.tournamentFinanceLedger).values({
          tournamentId: tournament.id,
          type: 'entry_contribution',
          amount: contributionToPool,
          description: `Player entry contribution to prize pool`
        });
      }
      
      res.json({ 
        success: true, 
        newPrizePool,
        message: `Joined tournament! Prize pool is now $${(newPrizePool / 100).toFixed(2)}`
      });
    } catch (err) {
      console.error("Failed to join tournament:", err);
      res.status(500).json({ message: "Failed to join tournament" });
    }
  });

  // Bets
  app.post(api.bets.create.path, isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const input = api.bets.create.input.parse(req.body);
      const bet = await storage.createBet({
        ...input,
        userId: user.id
      });
      res.status(201).json(bet);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.bets.list.path, isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const bets = await storage.getUserBets(user.id);
    res.json(bets);
  });

  // News & Memes
  app.get(api.news.list.path, async (req, res) => {
    try {
      const aggregatedNews = await getAggregatedNews();
      const formattedNews = aggregatedNews.slice(0, 20).map((item, index) => ({
        id: index + 1,
        title: item.title,
        content: item.content,
        imageUrl: item.imageUrl || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800',
        source: item.source,
        isMeme: false,
        publishedAt: item.pubDate,
        link: item.link
      }));
      res.json(formattedNews);
    } catch (error) {
      console.error('News aggregation error:', error);
      const news = await storage.getNews();
      res.json(news);
    }
  });

  app.get(api.news.memes.path, async (req, res) => {
    const memes = await storage.getMemes();
    res.json(memes);
  });

  // Aggregated News from RSS Feeds (IGN, PC Gamer, Esports.gg, Esports Insider)
  app.get("/api/aggregated-news", async (req, res) => {
    try {
      const source = req.query.source as string | undefined;
      const news = source 
        ? await getNewsBySource(source)
        : await getAggregatedNews();
      res.json(news);
    } catch (error) {
      console.error("Failed to fetch aggregated news:", error);
      res.status(500).json({ error: "Failed to fetch news" });
    }
  });

  // Game Stats & Live Scores API
  app.get("/api/supported-games", async (req, res) => {
    res.json(getSupportedGames());
  });

  app.get("/api/game/:gameId/status", async (req, res) => {
    const status = getApiStatus(req.params.gameId);
    res.json(status);
  });

  app.get("/api/game/:gameId/matches/upcoming", async (req, res) => {
    try {
      const matches = await getUpcomingMatches(req.params.gameId);
      res.json(matches);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch matches" });
    }
  });

  app.get("/api/game/:gameId/matches/live", async (req, res) => {
    try {
      const matches = await getLiveMatches(req.params.gameId);
      res.json(matches);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch live matches" });
    }
  });

  app.get("/api/game/:gameId/tournaments", async (req, res) => {
    try {
      const tournaments = await getGameTournaments(req.params.gameId);
      res.json(tournaments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tournaments" });
    }
  });

  app.get("/api/brawlstars/player/:tag", async (req, res) => {
    try {
      const stats = await getBrawlStarsPlayer(req.params.tag);
      if (!stats) {
        return res.status(404).json({ error: "Player not found or API not configured" });
      }
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch player stats" });
    }
  });

  app.get("/api/nba2k/player/:slug", async (req, res) => {
    try {
      const stats = await getNBA2KPlayer(req.params.slug);
      if (!stats) {
        return res.status(404).json({ error: "Player not found" });
      }
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch NBA 2K player" });
    }
  });

  app.get("/api/eafc/player/:name", async (req, res) => {
    try {
      const stats = await getEAFCPlayer(req.params.name);
      if (!stats) {
        return res.status(404).json({ error: "Player not found" });
      }
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch EA FC player" });
    }
  });

  // Marvel Rivals API routes
  app.get("/api/marvelrivals/player/:username", async (req, res) => {
    try {
      const stats = await getMarvelRivalsPlayer(req.params.username);
      if (!stats) {
        return res.status(404).json({ error: "Player not found or API not configured" });
      }
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch Marvel Rivals player" });
    }
  });

  app.get("/api/marvelrivals/heroes", async (req, res) => {
    try {
      const heroes = await getMarvelRivalsHeroes();
      res.json(heroes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch Marvel Rivals heroes" });
    }
  });

  app.get("/api/marvelrivals/player/:username/match-history", async (req, res) => {
    try {
      const matches = await getMarvelRivalsMatchHistory(req.params.username);
      res.json(matches);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch match history" });
    }
  });

  // Competition Rules API
  app.get("/api/competition-rules", async (req, res) => {
    const { organizer, gameId, format } = req.query;
    let rules = await storage.getCompetitionRules();
    
    if (organizer) rules = rules.filter(r => r.organizer === organizer);
    if (gameId) rules = rules.filter(r => r.gameId === gameId);
    if (format) rules = rules.filter(r => r.format === format);
    
    res.json(rules);
  });

  app.get("/api/competition-rules/:id", async (req, res) => {
    const rule = await storage.getCompetitionRule(Number(req.params.id));
    if (!rule) return res.status(404).json({ error: "Rule not found" });
    res.json(rule);
  });

  // Seed competition rules (admin only - one-time setup)
  app.post("/api/competition-rules/seed", async (req, res) => {
    try {
      const existingRules = await storage.getCompetitionRules();
      const existingKeys = new Set(existingRules.map(r => `${r.organizer}-${r.gameId}-${r.format}`));
      
      const seeded = [];
      for (const rule of COMPETITION_RULES) {
        const key = `${rule.organizer}-${rule.gameId}-${rule.format}`;
        if (!existingKeys.has(key)) {
          const created = await storage.createCompetitionRule(rule);
          seeded.push(created);
        }
      }
      
      if (seeded.length === 0) {
        return res.json({ message: "All rules already exist", count: existingRules.length });
      }
      
      res.json({ message: "Competition rules updated", added: seeded.length, total: existingRules.length + seeded.length });
    } catch (error) {
      console.error("Failed to seed rules:", error);
      res.status(500).json({ error: "Failed to seed competition rules" });
    }
  });

  // Esports Sites Directory
  app.get("/api/esports-sites", async (req, res) => {
    const sites = await storage.getEsportsSites();
    res.json(sites);
  });

  app.get("/api/esports-sites/:slug", async (req, res) => {
    const site = await storage.getEsportsSite(req.params.slug);
    if (!site) return res.status(404).json({ error: "Site not found" });
    res.json(site);
  });

  app.post("/api/esports-sites/seed", async (req, res) => {
    try {
      const allSites = await db.select({ slug: schema.esportsSites.slug }).from(schema.esportsSites);
      const existingSlugs = new Set(allSites.map(s => s.slug));
      
      const seeded = [];
      for (const site of ESPORTS_SITES) {
        if (!existingSlugs.has(site.slug)) {
          const created = await storage.createEsportsSite(site);
          seeded.push(created);
        }
      }
      
      if (seeded.length === 0) {
        return res.json({ message: "All sites already exist", count: allSites.length });
      }
      
      res.json({ message: "Esports sites seeded", added: seeded.length, total: allSites.length + seeded.length });
    } catch (error) {
      console.error("Failed to seed esports sites:", error);
      res.status(500).json({ error: "Failed to seed esports sites" });
    }
  });

  // Challenges - Solo high score competitions
  app.get("/api/challenges", async (req, res) => {
    const allChallenges = await storage.getChallenges();
    // Filter by status if provided
    const { status, gameId } = req.query;
    let filtered = allChallenges;
    if (status) filtered = filtered.filter(c => c.status === status);
    if (gameId) filtered = filtered.filter(c => c.gameId === gameId);
    res.json(filtered);
  });

  app.get("/api/challenges/:id", async (req, res) => {
    const challenge = await storage.getChallenge(Number(req.params.id));
    if (!challenge) return res.status(404).json({ error: "Challenge not found" });
    res.json(challenge);
  });

  app.get("/api/challenges/:id/leaderboard", async (req, res) => {
    const entries = await storage.getChallengeEntries(Number(req.params.id));
    // Enrich with usernames
    const enriched = await Promise.all(entries.map(async (entry) => {
      const profile = await storage.getUserProfile(entry.userId);
      return { ...entry, username: profile?.username || "Unknown" };
    }));
    res.json(enriched);
  });

  app.post("/api/challenges/:id/join", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const userId = user.claims?.sub || user.id;
    const challengeId = Number(req.params.id);

    try {
      const challenge = await storage.getChallenge(challengeId);
      if (!challenge) {
        return res.status(404).json({ message: "Challenge not found" });
      }
      
      // Block joining expired or inactive challenges
      if (challenge.status !== 'active') {
        return res.status(400).json({ message: "This challenge is no longer active" });
      }

      // Check if already joined
      const existing = await storage.getChallengeEntry(challengeId, userId);
      if (existing) {
        return res.status(400).json({ message: "Already joined this challenge" });
      }

      // Platform fee + challenge entry fee
      const PLATFORM_FEE = 50;
      const entryFee = challenge.entryFee || 0;
      const totalCost = PLATFORM_FEE + entryFee;

      const profile = await storage.getUserProfile(userId);
      const currentBalance = profile?.balance || 0;

      if (currentBalance < totalCost) {
        return res.status(400).json({
          message: `Insufficient balance. Need $${(totalCost / 100).toFixed(2)} (entry fee + platform fee).`
        });
      }

      // Join first, then deduct (so if join fails, no fees are taken)
      const entry = await storage.joinChallenge(challengeId, userId);
      
      // Capture baseline stats for API-supported games
      const gameConfigId = challenge.gameId; // challenges use gameConfig string IDs directly
      if (gameConfigId && isGameSupported(gameConfigId)) {
        const baselineStats = await fetchPlayerStats(userId, gameConfigId);
        if (baselineStats) {
          console.log(`[Challenge] Captured baseline stats for user ${userId} in challenge ${challengeId}`);
        } else {
          console.log(`[Challenge] No linked account for game ${gameConfigId}, manual verification required`);
        }
      }

      // Deduct total cost
      await storage.updateUserProfile(userId, { balance: currentBalance - totalCost });

      // Log platform fee
      await storage.createTransaction({
        userId,
        type: 'platform_fee',
        amount: PLATFORM_FEE,
        status: 'completed',
        description: 'Challenge platform fee'
      });

      // Log entry fee
      if (entryFee > 0) {
        await storage.createTransaction({
          userId,
          type: 'entry_fee',
          amount: entryFee,
          status: 'completed',
          description: `Challenge entry: ${challenge.name}`
        });
      }

      res.json({ success: true, entry });
    } catch (err) {
      console.error("Failed to join challenge:", err);
      res.status(500).json({ message: "Failed to join challenge" });
    }
  });

  // Submit score for tiered challenge progression
  app.post("/api/challenges/:id/submit", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const userId = user.claims?.sub || user.id;
    const challengeId = Number(req.params.id);

    try {
      const challenge = await storage.getChallenge(challengeId);
      if (!challenge) {
        return res.status(404).json({ message: "Challenge not found" });
      }

      // Check if user has joined
      const entry = await storage.getChallengeEntry(challengeId, userId);
      if (!entry) {
        return res.status(400).json({ message: "You must join this challenge first" });
      }

      let { score, proofUrl } = req.body;
      
      // For API-supported games, auto-fetch stats to verify/supplement manual score
      const gameConfigId = challenge.gameId;
      let apiScore: number | null = null;
      let apiVerified = false;
      
      if (gameConfigId && isGameSupported(gameConfigId)) {
        const currentStats = await fetchPlayerStats(userId, gameConfigId);
        if (currentStats && currentStats.stats) {
          // Extract the relevant metric value from API stats
          const metric = challenge.metric; // 'kills', 'xp', 'points', 'score', 'trophies', 'wins'
          const stats = currentStats.stats;
          
          // Only use API score if the metric exists in stats and has a valid value
          const metricValue = stats[metric];
          if (typeof metricValue === 'number' && metricValue >= 0) {
            apiScore = metricValue;
            apiVerified = true;
            console.log(`[Challenge] API-verified score for user ${userId}: ${apiScore} (metric: ${metric})`);
            
            // Only override manual score if API score is actually higher
            if (typeof score === 'number' && apiScore > score) {
              score = apiScore;
            } else if (typeof score !== 'number' && typeof apiScore === 'number') {
              // Only use API score as fallback when it's valid
              score = apiScore;
            }
          } else {
            // Fallback to common stats fields only if they have valid numeric values
            // Use nullish checks to properly handle zero values
            const trophies = typeof stats.trophies === 'number' ? stats.trophies : null;
            const statsScore = typeof stats.score === 'number' ? stats.score : null;
            const kills = typeof stats.kills === 'number' ? stats.kills : null;
            
            // Pick first available valid metric
            const fallbackScore = trophies ?? statsScore ?? kills;
            if (typeof fallbackScore === 'number' && fallbackScore >= 0) {
              apiScore = fallbackScore;
              apiVerified = true;
              console.log(`[Challenge] API-verified fallback score for user ${userId}: ${apiScore}`);
              
              if (typeof score === 'number' && apiScore > score) {
                score = apiScore;
              } else if (typeof score !== 'number' && typeof apiScore === 'number') {
                // Only use API score as fallback when it's valid
                score = apiScore;
              }
            }
          }
        }
      }
      
      // Allow manual score submission even if API fetch failed
      if (typeof score !== 'number' || score < 0) {
        return res.status(400).json({ message: "Invalid score - please provide a valid score" });
      }

      // Determine which tiers are completed based on score
      // Tier prizes: $5 (500c), $10 (1000c), $20 (2000c), $50 (5000c)
      const TIER_PRIZES = [500, 1000, 2000, 5000]; // cents
      let newEarnings = 0;
      
      // Check if score meets tier targets - preserve prior completions (once completed, always completed)
      const tier1Completed = entry.tier1Completed || score >= challenge.tier1Target;
      const tier2Completed = entry.tier2Completed || score >= challenge.tier2Target;
      const tier3Completed = entry.tier3Completed || score >= challenge.tier3Target;
      const tier4Completed = entry.tier4Completed || score >= challenge.tier4Target;

      // Calculate new earnings (only pay for newly completed tiers - prior completions don't get re-paid)
      if (tier1Completed && !entry.tier1Completed) newEarnings += TIER_PRIZES[0];
      if (tier2Completed && !entry.tier2Completed) newEarnings += TIER_PRIZES[1];
      if (tier3Completed && !entry.tier3Completed) newEarnings += TIER_PRIZES[2];
      if (tier4Completed && !entry.tier4Completed) newEarnings += TIER_PRIZES[3];

      const newTotalEarned = (entry.totalEarned || 0) + newEarnings;

      // Update entry - use best score if higher than current
      const bestScore = Math.max(score, entry.currentScore || 0);
      const updated = await storage.updateChallengeEntry(entry.id, {
        currentScore: bestScore,
        proofUrl: proofUrl || entry.proofUrl,
        tier1Completed,
        tier2Completed,
        tier3Completed,
        tier4Completed,
        totalEarned: newTotalEarned,
        completedAt: tier4Completed && !entry.tier4Completed ? new Date() : entry.completedAt
      });

      // Credit earnings to user's wallet
      if (newEarnings > 0) {
        const profile = await storage.getUserProfile(userId);
        const currentBalance = profile?.balance || 0;
        await storage.updateUserProfile(userId, { balance: currentBalance + newEarnings });

        await storage.createTransaction({
          userId,
          type: 'challenge_payout',
          amount: newEarnings,
          status: 'completed',
          description: `Challenge prize: ${challenge.name}`
        });
      }

      res.json({ 
        success: true, 
        entry: updated, 
        newEarnings: newEarnings / 100,
        tiersCompleted: [tier1Completed, tier2Completed, tier3Completed, tier4Completed],
        apiVerified,
        apiScore
      });
    } catch (err) {
      console.error("Failed to submit score:", err);
      res.status(500).json({ message: "Failed to submit score" });
    }
  });

  // Game Config API - Get supported games with API status
  app.get("/api/game-config", async (req, res) => {
    res.json(SUPPORTED_GAMES);
  });

  app.get("/api/game-config/:id", async (req, res) => {
    const game = getGameById(req.params.id);
    if (!game) return res.status(404).json({ error: "Game not found" });
    res.json(game);
  });

  // Instant Challenge - Create a challenge for a game and join immediately
  app.post("/api/challenges/instant", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const userId = user.claims?.sub || user.id;
    const { gameId, metric } = req.body;

    try {
      const gameConfig = getGameById(gameId);
      if (!gameConfig) {
        return res.status(400).json({ message: "Invalid game" });
      }

      // Generate AI-style tier targets based on metric
      const metricMultipliers: Record<string, number[]> = {
        kills: [10, 25, 50, 100],
        xp: [1000, 2500, 5000, 10000],
        points: [500, 1200, 2500, 5000],
        score: [100, 250, 500, 1000],
        wins: [1, 3, 5, 10],
        assists: [5, 15, 30, 50],
        goals: [2, 5, 10, 20],
        touchdowns: [1, 3, 5, 8],
        threepointers: [3, 8, 15, 25]
      };

      const targets = metricMultipliers[metric] || metricMultipliers.score;

      // Create the instant challenge
      const challenge = await storage.createChallenge({
        gameId,
        name: `${gameConfig.name} ${metric.charAt(0).toUpperCase() + metric.slice(1)} Challenge`,
        description: `Compete in ${gameConfig.name} and hit the ${metric} targets to earn prizes!`,
        metric,
        entryFee: 300, // $3
        tier1Target: targets[0],
        tier2Target: targets[1],
        tier3Target: targets[2],
        tier4Target: targets[3],
        tier1Description: `Reach ${targets[0]} ${metric}`,
        tier2Description: `Reach ${targets[1]} ${metric}`,
        tier3Description: `Reach ${targets[2]} ${metric}`,
        tier4Description: `Reach ${targets[3]} ${metric}`,
        status: "active"
      });

      // Auto-join the user
      const PLATFORM_FEE = 50;
      const entryFee = 300;
      const totalCost = PLATFORM_FEE + entryFee;

      const profile = await storage.getUserProfile(userId);
      const currentBalance = profile?.balance || 0;

      if (currentBalance < totalCost) {
        return res.status(400).json({
          message: `Insufficient balance. Need $${(totalCost / 100).toFixed(2)} (entry fee + platform fee).`
        });
      }

      const entry = await storage.joinChallenge(challenge.id, userId);
      
      // Capture baseline stats for API-supported games
      if (gameId && isGameSupported(gameId)) {
        const baselineStats = await fetchPlayerStats(userId, gameId);
        if (baselineStats) {
          console.log(`[InstantChallenge] Captured baseline stats for user ${userId} in challenge ${challenge.id}`);
        }
      }

      await storage.updateUserProfile(userId, { balance: currentBalance - totalCost });

      await storage.createTransaction({
        userId,
        type: 'platform_fee',
        amount: PLATFORM_FEE,
        status: 'completed',
        description: 'Challenge platform fee'
      });

      await storage.createTransaction({
        userId,
        type: 'entry_fee',
        amount: entryFee,
        status: 'completed',
        description: `Challenge entry: ${challenge.name}`
      });

      res.json({ success: true, challenge, entry });
    } catch (err) {
      console.error("Failed to create instant challenge:", err);
      res.status(500).json({ message: "Failed to create challenge" });
    }
  });

  // Get user's active challenge entries
  app.get("/api/user/challenges", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const userId = user.claims?.sub || user.id;
    
    try {
      const entries = await storage.getUserChallengeEntries(userId);
      res.json(entries);
    } catch (err) {
      console.error("Failed to get user challenges:", err);
      res.status(500).json({ message: "Failed to get challenges" });
    }
  });

  // Admin Routes
  app.get("/api/admin/stats", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const userId = user.claims?.sub || user.id;
    const profile = await storage.getUserProfile(userId);
    
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }

    try {
      const users = await storage.getAllUsers();
      const challenges = await storage.getChallenges();
      const matches = await storage.getMatches();
      const tournaments = await storage.getTournaments();

      res.json({
        totalUsers: users.length,
        totalChallenges: challenges.length,
        activeChallenges: challenges.filter(c => c.status === 'active').length,
        totalMatches: matches.length,
        totalTournaments: tournaments.length
      });
    } catch (err) {
      console.error("Failed to get admin stats:", err);
      res.status(500).json({ message: "Failed to get stats" });
    }
  });

  app.post("/api/admin/set-role", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const userId = user.claims?.sub || user.id;
    const profile = await storage.getUserProfile(userId);
    
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }

    const { targetUserId, role } = req.body;
    if (!['player', 'admin'].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    try {
      await storage.updateUserProfile(targetUserId, { role });
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ message: "Failed to update role" });
    }
  });

  // Admin Tournament Management
  app.post("/api/admin/tournaments", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const profile = await storage.getUserProfile(user.id);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      const tournament = await storage.createTournament(req.body);
      res.status(201).json(tournament);
    } catch (err) {
      console.error("Failed to create tournament:", err);
      res.status(500).json({ message: "Failed to create tournament" });
    }
  });

  app.patch("/api/admin/tournaments/:id", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const profile = await storage.getUserProfile(user.id);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      const tournament = await storage.updateTournament(Number(req.params.id), req.body);
      res.json(tournament);
    } catch (err) {
      console.error("Failed to update tournament:", err);
      res.status(500).json({ message: "Failed to update tournament" });
    }
  });

  app.delete("/api/admin/tournaments/:id", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const profile = await storage.getUserProfile(user.id);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      await storage.deleteTournament(Number(req.params.id));
      res.json({ success: true });
    } catch (err) {
      console.error("Failed to delete tournament:", err);
      res.status(500).json({ message: "Failed to delete tournament" });
    }
  });

  // Admin Blog Management
  app.post("/api/admin/blog", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const profile = await storage.getUserProfile(user.id);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      const post = await storage.createNews(req.body);
      res.status(201).json(post);
    } catch (err) {
      console.error("Failed to create blog post:", err);
      res.status(500).json({ message: "Failed to create post" });
    }
  });

  app.patch("/api/admin/blog/:id", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const profile = await storage.getUserProfile(user.id);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      const post = await storage.updateNews(Number(req.params.id), req.body);
      res.json(post);
    } catch (err) {
      console.error("Failed to update blog post:", err);
      res.status(500).json({ message: "Failed to update post" });
    }
  });

  app.delete("/api/admin/blog/:id", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const profile = await storage.getUserProfile(user.id);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      await storage.deleteNews(Number(req.params.id));
      res.json({ success: true });
    } catch (err) {
      console.error("Failed to delete blog post:", err);
      res.status(500).json({ message: "Failed to delete post" });
    }
  });

  // Admin Forum Management
  app.post("/api/admin/forum/categories", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const profile = await storage.getUserProfile(user.id);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      const category = await storage.createForumCategory(req.body);
      res.status(201).json(category);
    } catch (err) {
      console.error("Failed to create forum category:", err);
      res.status(500).json({ message: "Failed to create category" });
    }
  });

  app.delete("/api/admin/forum/categories/:id", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const profile = await storage.getUserProfile(user.id);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      await storage.deleteForumCategory(Number(req.params.id));
      res.json({ success: true });
    } catch (err) {
      console.error("Failed to delete forum category:", err);
      res.status(500).json({ message: "Failed to delete category" });
    }
  });

  // Admin Payout Management
  app.get("/api/admin/pending-payouts", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const profile = await storage.getUserProfile(user.id);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      const transactions = await storage.getPendingPayouts();
      res.json(transactions);
    } catch (err) {
      console.error("Failed to get pending payouts:", err);
      res.status(500).json({ message: "Failed to get payouts" });
    }
  });

  app.post("/api/admin/payouts/:id/approve", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const profile = await storage.getUserProfile(user.id);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      await storage.approveTransaction(Number(req.params.id));
      res.json({ success: true });
    } catch (err) {
      console.error("Failed to approve payout:", err);
      res.status(500).json({ message: "Failed to approve payout" });
    }
  });

  app.post("/api/admin/payouts/:id/reject", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const profile = await storage.getUserProfile(user.id);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      await storage.rejectTransaction(Number(req.params.id));
      res.json({ success: true });
    } catch (err) {
      console.error("Failed to reject payout:", err);
      res.status(500).json({ message: "Failed to reject payout" });
    }
  });

  // Admin User Ban
  app.post("/api/admin/users/:id/ban", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const profile = await storage.getUserProfile(user.id);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      await storage.updateUserProfile(req.params.id, { role: 'banned' });
      res.json({ success: true });
    } catch (err) {
      console.error("Failed to ban user:", err);
      res.status(500).json({ message: "Failed to ban user" });
    }
  });

  // Admin Game Management
  app.post("/api/admin/games", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const profile = await storage.getUserProfile(user.id);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      const game = await storage.createGame(req.body);
      res.status(201).json(game);
    } catch (err) {
      console.error("Failed to add game:", err);
      res.status(500).json({ message: "Failed to add game" });
    }
  });

  app.delete("/api/admin/games/:id", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const profile = await storage.getUserProfile(user.id);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      await storage.deleteGame(req.params.id);
      res.json({ success: true });
    } catch (err) {
      console.error("Failed to remove game:", err);
      res.status(500).json({ message: "Failed to remove game" });
    }
  });

  // Admin Match Management
  app.post("/api/admin/matches/:id/verify", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const userId = user.claims?.sub || user.id;
    const profile = await storage.getUserProfile(userId);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      const { winnerId } = req.body;
      const match = await storage.verifyMatch(Number(req.params.id), winnerId);
      res.json(match);
    } catch (err) {
      console.error("Failed to verify match:", err);
      res.status(500).json({ message: "Failed to verify match" });
    }
  });

  app.post("/api/admin/matches/:id/cancel", isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const userId = user.claims?.sub || user.id;
    const profile = await storage.getUserProfile(userId);
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    try {
      await storage.cancelMatch(Number(req.params.id));
      res.json({ success: true });
    } catch (err) {
      console.error("Failed to cancel match:", err);
      res.status(500).json({ message: "Failed to cancel match" });
    }
  });

  // Match Verification Request System
  // Player submits match result for verification
  const submitResultSchema = z.object({
    claimedWinnerId: z.string().min(1, "Winner ID is required"),
    scorePlayer1: z.number().optional().default(0),
    scorePlayer2: z.number().optional().default(0),
    proofUrl: z.string().url().optional().nullable(),
    proofType: z.enum(['screenshot', 'twitch']).optional().default('screenshot')
  });

  app.post("/api/matches/:id/submit-result", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub || user.id;
      const matchId = Number(req.params.id);
      
      // Validate input
      const parseResult = submitResultSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ message: parseResult.error.errors[0].message });
      }
      const { claimedWinnerId, scorePlayer1, scorePlayer2, proofUrl, proofType } = parseResult.data;

      const match = await storage.getMatch(matchId);
      if (!match) {
        return res.status(404).json({ message: "Match not found" });
      }

      if (match.player1Id !== userId && match.player2Id !== userId) {
        return res.status(403).json({ message: "Only match participants can submit results" });
      }

      if (match.status !== 'in_progress') {
        return res.status(400).json({ message: "Match is not in progress" });
      }

      // Validate claimedWinnerId is a match participant
      if (claimedWinnerId !== match.player1Id && claimedWinnerId !== match.player2Id) {
        return res.status(400).json({ message: "Claimed winner must be a match participant" });
      }

      // Check if this user already submitted a pending request for this match
      const existingRequests = await db.select().from(schema.matchVerificationRequests)
        .where(and(
          eq(schema.matchVerificationRequests.matchId, matchId),
          eq(schema.matchVerificationRequests.submittedBy, userId),
          eq(schema.matchVerificationRequests.status, 'pending')
        ));
      
      if (existingRequests.length > 0) {
        return res.status(400).json({ message: "You already have a pending verification request for this match" });
      }

      // Try API verification for supported games
      const game = await storage.getGame(match.gameId);
      const gameConfigId = game ? await getGameConfigId(match.gameId) : null;
      let apiVerified = false;
      let apiVerificationData = null;

      if (gameConfigId && isGameSupported(gameConfigId)) {
        try {
          // Get end snapshots for both players
          await captureMatchEndSnapshot(matchId, match.player1Id, gameConfigId);
          if (match.player2Id) {
            await captureMatchEndSnapshot(matchId, match.player2Id, gameConfigId);
          }

          // Determine winner from API stats
          const apiResult = await determineMatchWinner(matchId);
          if (apiResult.winnerId) {
            apiVerified = true;
            apiVerificationData = apiResult;
            
            // If API verification matches claimed result, auto-approve
            if (apiResult.winnerId === claimedWinnerId) {
              const verificationRequest = await storage.createMatchVerificationRequest({
                matchId,
                submittedBy: userId,
                claimedWinnerId,
                scorePlayer1: scorePlayer1 || 0,
                scorePlayer2: scorePlayer2 || 0,
                proofType: 'api',
                proofUrl: null,
                apiVerified: true,
                apiVerificationData,
                status: 'auto_approved'
              });

              // Complete the match with API-verified winner
              await storage.verifyMatch(matchId, claimedWinnerId);
              await processMatchPayout(matchId, claimedWinnerId, match.wagerAmount || 0);

              return res.json({ 
                message: "Match result verified automatically via game API",
                verificationRequest,
                autoApproved: true
              });
            }
          }
        } catch (err) {
          console.error("API verification failed:", err);
        }
      }

      // If no API or API doesn't match, create pending request for admin review
      const verificationRequest = await storage.createMatchVerificationRequest({
        matchId,
        submittedBy: userId,
        claimedWinnerId,
        scorePlayer1: scorePlayer1 || 0,
        scorePlayer2: scorePlayer2 || 0,
        proofType: proofType || 'screenshot',
        proofUrl,
        apiVerified,
        apiVerificationData,
        status: 'pending'
      });

      res.json({ 
        message: "Match result submitted for admin verification",
        verificationRequest,
        autoApproved: false
      });
    } catch (err) {
      console.error("Failed to submit match result:", err);
      res.status(500).json({ message: "Failed to submit match result" });
    }
  });

  // Admin: Get pending verification requests
  app.get("/api/admin/verification-requests", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub || user.id;
      const profile = await storage.getUserProfile(userId);
      if (profile?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const requests = await storage.getPendingVerificationRequests();
      
      // Enhance with player info
      const enhancedRequests = await Promise.all(requests.map(async (req) => {
        const player1 = await storage.getUserProfile(req.match.player1Id);
        const player2 = req.match.player2Id ? await storage.getUserProfile(req.match.player2Id) : null;
        const submitter = await storage.getUserProfile(req.submittedBy);
        const game = await storage.getGame(req.match.gameId);
        return {
          ...req,
          player1: player1 ? { id: req.match.player1Id, username: player1.username } : null,
          player2: player2 ? { id: req.match.player2Id, username: player2.username } : null,
          submitter: submitter ? { id: req.submittedBy, username: submitter.username } : null,
          game: game ? { id: game.id, name: game.name } : null
        };
      }));

      res.json(enhancedRequests);
    } catch (err) {
      console.error("Failed to get verification requests:", err);
      res.status(500).json({ message: "Failed to get verification requests" });
    }
  });

  // Admin: Approve verification request
  app.post("/api/admin/verification-requests/:id/approve", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub || user.id;
      const profile = await storage.getUserProfile(userId);
      if (profile?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const requestId = Number(req.params.id);
      const { notes } = req.body;

      const verificationRequest = await storage.getMatchVerificationRequest(requestId);
      if (!verificationRequest) {
        return res.status(404).json({ message: "Verification request not found" });
      }

      if (verificationRequest.status !== 'pending') {
        return res.status(400).json({ message: "Request already processed" });
      }

      // Approve the request
      await storage.approveVerificationRequest(requestId, userId, notes);

      // Complete the match with the claimed winner
      const match = await storage.getMatch(verificationRequest.matchId);
      if (match) {
        await storage.verifyMatch(match.id, verificationRequest.claimedWinnerId);
        await processMatchPayout(match.id, verificationRequest.claimedWinnerId, match.wagerAmount || 0);
      }

      res.json({ message: "Verification request approved, match completed" });
    } catch (err) {
      console.error("Failed to approve verification request:", err);
      res.status(500).json({ message: "Failed to approve verification request" });
    }
  });

  // Admin: Reject verification request
  app.post("/api/admin/verification-requests/:id/reject", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub || user.id;
      const profile = await storage.getUserProfile(userId);
      if (profile?.role !== 'admin') {
        return res.status(403).json({ message: "Admin access required" });
      }

      const requestId = Number(req.params.id);
      const { notes } = req.body;

      const verificationRequest = await storage.getMatchVerificationRequest(requestId);
      if (!verificationRequest) {
        return res.status(404).json({ message: "Verification request not found" });
      }

      if (verificationRequest.status !== 'pending') {
        return res.status(400).json({ message: "Request already processed" });
      }

      // Reject the request - match stays in disputed state
      await storage.rejectVerificationRequest(requestId, userId, notes);

      // Update match to disputed status
      const match = await storage.getMatch(verificationRequest.matchId);
      if (match) {
        await db.update(schema.matches)
          .set({ status: 'disputed' })
          .where(eq(schema.matches.id, match.id));
      }

      res.json({ message: "Verification request rejected, match marked as disputed" });
    } catch (err) {
      console.error("Failed to reject verification request:", err);
      res.status(500).json({ message: "Failed to reject verification request" });
    }
  });

  // Get verification request status for a match
  app.get("/api/matches/:id/verification-status", isAuthenticated, async (req, res) => {
    try {
      const matchId = Number(req.params.id);
      const request = await storage.getMatchVerificationRequestByMatchId(matchId);
      
      if (!request) {
        return res.json({ hasRequest: false });
      }

      res.json({ 
        hasRequest: true, 
        status: request.status,
        apiVerified: request.apiVerified,
        createdAt: request.createdAt,
        reviewedAt: request.reviewedAt
      });
    } catch (err) {
      console.error("Failed to get verification status:", err);
      res.status(500).json({ message: "Failed to get verification status" });
    }
  });

  // Forum
  app.get(api.forum.categories.path, async (req, res) => {
    const categories = await storage.getForumCategories();
    res.json(categories);
  });

  app.get(api.forum.threads.path, async (req, res) => {
    const threads = await storage.getForumThreads(req.params.slug);
    res.json(threads);
  });

  app.post(api.forum.createThread.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.forum.createThread.input.parse(req.body);
      const user = req.user as any;
      const thread = await storage.createForumThread({
        ...input,
        authorId: user.id
      });
      res.status(201).json(thread);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.forum.posts.path, async (req, res) => {
    const posts = await storage.getForumPosts(Number(req.params.id));
    res.json(posts);
  });

  app.post(api.forum.createPost.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.forum.createPost.input.parse(req.body);
      const user = req.user as any;
      const post = await storage.createForumPost({
        ...input,
        authorId: user.id
      });
      res.status(201).json(post);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Chat
  app.get(api.chat.rooms.path, async (req, res) => {
    const rooms = await storage.getChatRooms();
    res.json(rooms);
  });

  app.get(api.chat.messages.path, async (req, res) => {
    const messages = await storage.getChatMessages(Number(req.params.roomId));
    res.json(messages);
  });

  app.post(api.chat.sendMessage.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.chat.sendMessage.input.parse(req.body);
      const user = req.user as any;
      const userId = user.id || user.claims?.sub;
      const message = await storage.createChatMessage({
        roomId: Number(req.params.roomId),
        content: input.content,
        userId: userId
      });
      res.status(201).json(message);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.users.getProfile.path, async (req, res) => {
    const profile = await storage.getUserProfile(req.params.id);
    if (!profile) return res.status(404).json({ message: "Profile not found" });
    res.json(profile);
  });

  app.patch(api.users.updateProfile.path, isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const input = api.users.updateProfile.input.parse(req.body);
    const updated = await storage.updateUserProfile(user.id || user.claims.sub, input);
    res.json(updated);
  });

  app.get(api.users.list.path, isAuthenticated, async (req, res) => {
    const user = req.user as any;
    const userId = user.id || user.claims.sub;
    const profile = await storage.getUserProfile(userId); 
    if (profile?.role !== 'admin') {
      return res.status(403).json({ message: "Admin access required" });
    }
    const usersList = await storage.getAllUsers();
    res.json(usersList);
  });

  // PayPal Integration Routes
  app.get("/paypal/setup", async (req, res) => {
    await loadPaypalDefault(req, res);
  });

  app.post("/paypal/order", async (req, res) => {
    await createPaypalOrder(req, res);
  });

  app.post("/paypal/order/:orderID/capture", async (req, res) => {
    await capturePaypalOrder(req, res);
  });

  // Stripe Integration Routes (Cash App Pay, Card)
  app.get("/api/stripe/config", async (req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      res.status(503).json({ error: "Stripe not configured" });
    }
  });

  app.post("/api/stripe/create-deposit-session", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user?.id || user?.claims?.sub;
      const { amount } = req.body; // Amount in cents
      
      if (!userId) {
        console.error("No userId found in user object:", user);
        return res.status(401).json({ error: "User not authenticated properly" });
      }
      
      if (!amount || amount < 100) {
        return res.status(400).json({ error: "Minimum deposit is $1.00" });
      }

      // Ensure user profile exists before updating
      await storage.ensureUserExtended(userId);

      // Get or create Stripe customer
      const profile = await storage.getUserProfile(userId);
      let customerId = (profile as any)?.stripeCustomerId;
      
      // Always try to create session, if customer doesn't exist create a new one
      const createNewCustomer = async () => {
        const customer = await stripeService.createCustomer(user.email || `user_${userId}@cashoutgaming.com`, userId);
        await storage.updateUserProfile(userId, { stripeCustomerId: customer.id });
        return customer.id;
      };
      
      if (!customerId) {
        customerId = await createNewCustomer();
      }

      const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;
      
      // Try to create session, recreate customer if it doesn't exist in this Stripe environment
      let session;
      try {
        session = await stripeService.createDepositSession(
          customerId,
          amount,
          userId,
          `${baseUrl}/wallet?success=true&session_id={CHECKOUT_SESSION_ID}`,
          `${baseUrl}/wallet?canceled=true`
        );
      } catch (stripeError: any) {
        // If customer doesn't exist (switched from test to live mode), create a new one
        if (stripeError?.code === 'resource_missing') {
          customerId = await createNewCustomer();
          session = await stripeService.createDepositSession(
            customerId,
            amount,
            userId,
            `${baseUrl}/wallet?success=true&session_id={CHECKOUT_SESSION_ID}`,
            `${baseUrl}/wallet?canceled=true`
          );
        } else {
          throw stripeError;
        }
      }

      res.json({ url: session.url, sessionId: session.id });
    } catch (error: any) {
      console.error("Stripe session error:", error);
      res.status(500).json({ error: "Failed to create payment session" });
    }
  });

  app.post("/api/stripe/create-cashapp-payment", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user?.id || user?.claims?.sub;
      const { amount } = req.body;
      
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated properly" });
      }
      
      if (!amount || amount < 100) {
        return res.status(400).json({ error: "Minimum deposit is $1.00" });
      }

      // Ensure user profile exists before updating
      await storage.ensureUserExtended(userId);

      const profile = await storage.getUserProfile(userId);
      let customerId = (profile as any)?.stripeCustomerId;
      
      if (!customerId) {
        const customer = await stripeService.createCustomer(user.email || `user_${userId}@cashoutgaming.com`, userId);
        customerId = customer.id;
        // Persist the Stripe customer ID to the user profile
        await storage.updateUserProfile(userId, { stripeCustomerId: customerId });
      }

      const paymentIntent = await stripeService.createCashAppPayment(customerId, amount, userId);
      res.json({ 
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id
      });
    } catch (error: any) {
      console.error("Cash App payment error:", error);
      res.status(500).json({ error: "Failed to create Cash App payment" });
    }
  });

  // Verify and credit Stripe deposit
  app.post("/api/stripe/verify-deposit", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user?.id || user?.claims?.sub;
      const { sessionId } = req.body;
      
      if (!userId) {
        console.error("No userId found in user object:", user);
        return res.status(401).json({ error: "User not authenticated properly" });
      }
      
      if (!sessionId) {
        return res.status(400).json({ error: "Session ID required" });
      }

      // Check if this session was already processed
      const existingTx = await storage.getTransactionByStripeId(sessionId);
      if (existingTx) {
        return res.json({ success: true, already_processed: true });
      }

      // Retrieve the session from Stripe
      const session = await stripeService.retrieveSession(sessionId);
      
      if (session.payment_status !== 'paid') {
        return res.status(400).json({ error: "Payment not completed" });
      }

      // Verify the user matches
      if (session.metadata?.userId !== userId) {
        return res.status(403).json({ error: "Session does not belong to this user" });
      }

      const amountCents = parseInt(session.metadata?.amountCents || '0', 10);
      if (amountCents <= 0) {
        return res.status(400).json({ error: "Invalid amount" });
      }

      // Credit the user's balance
      const profile = await storage.getUserProfile(userId);
      const newBalance = (profile?.balance || 0) + amountCents;
      await storage.updateUserProfile(userId, { balance: newBalance });

      // Record the transaction
      await storage.createTransaction({
        userId,
        type: 'deposit',
        amount: amountCents,
        status: 'completed',
        description: `Wallet deposit via Stripe`,
        stripePaymentId: sessionId
      });

      res.json({ success: true, newBalance });
    } catch (error: any) {
      console.error("Deposit verification error:", error);
      res.status(500).json({ error: "Failed to verify deposit" });
    }
  });

  // User Profile & Wallet Routes
  app.get("/api/user/profile", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub || user.id;
      const profile = await storage.getUserProfile(userId);
      
      // Prevent caching for balance updates
      res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      res.set('Pragma', 'no-cache');
      res.set('Expires', '0');
      
      res.json({
        id: userId,
        balance: profile?.balance || 0,
        username: profile?.username || user.email,
        stripeCustomerId: profile?.stripeCustomerId,
        role: profile?.role || 'player'
      });
    } catch (error) {
      console.error("Profile fetch error:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.get("/api/user/transactions", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub || user.id;
      const transactions = await storage.getUserTransactions(userId);
      res.json(transactions || []);
    } catch (error) {
      console.error("Transactions fetch error:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  app.patch("/api/user/profile", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user.claims?.sub || user.id;
      
      const allowedFields = ['avatarUrl', 'bio', 'twitterHandle', 'discordId', 'instagramHandle', 'tiktokHandle', 'psnId', 'xboxGamertag', 'steamId', 'epicGamesId', 'riotId', 'activisionId'];
      const sanitizedData: Record<string, string> = {};
      
      for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
          const value = String(req.body[field]).slice(0, 200);
          sanitizedData[field] = value;
        }
      }
      
      const updated = await storage.updateUserProfile(userId, sanitizedData);
      res.json(updated);
    } catch (error) {
      console.error("Profile update error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  app.get("/api/users/:id/profile", async (req, res) => {
    try {
      const userId = req.params.id;
      const profile = await storage.getUserProfile(userId);
      if (!profile) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({
        id: userId,
        username: profile.username,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
        twitterHandle: profile.twitterHandle,
        discordId: profile.discordId,
        instagramHandle: profile.instagramHandle,
        tiktokHandle: profile.tiktokHandle,
        psnId: profile.psnId,
        xboxGamertag: profile.xboxGamertag,
        steamId: profile.steamId,
        epicGamesId: profile.epicGamesId,
        riotId: profile.riotId,
        activisionId: profile.activisionId,
        xp: profile.xp,
        role: profile.role
      });
    } catch (error) {
      console.error("Profile fetch error:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  // Gaming Account Login (for users with verified linked accounts)
  app.post("/api/auth/gaming-login", async (req, res) => {
    try {
      const { platform, platformUserId } = req.body;
      
      if (!platform || !platformUserId) {
        return res.status(400).json({ success: false, message: "Platform and user ID are required" });
      }

      const userId = await storage.findUserByLinkedAccount(platform, platformUserId);
      
      if (!userId) {
        return res.status(401).json({ 
          success: false, 
          message: "This gaming account is not linked to any Cash Out account. Please register first with Replit, then link your gaming account." 
        });
      }

      const profile = await storage.getUserProfile(userId);
      if (!profile) {
        return res.status(401).json({ success: false, message: "User account not found" });
      }

      req.session.userId = userId;
      req.session.user = {
        id: userId,
        username: profile.username,
        email: profile.email || undefined
      };

      res.json({ success: true, userId, message: "Login successful!" });
    } catch (error) {
      console.error("Gaming login error:", error);
      res.status(500).json({ success: false, message: "Login failed" });
    }
  });

  // Linked Gaming Accounts Routes
  app.get("/api/user/linked-accounts", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user?.id || user?.claims?.sub;
      const accounts = await storage.getLinkedAccounts(userId);
      res.json(accounts);
    } catch (error) {
      console.error("Linked accounts fetch error:", error);
      res.status(500).json({ error: "Failed to fetch linked accounts" });
    }
  });

  app.post("/api/user/link-account", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user?.id || user?.claims?.sub;
      const { platform, platformUserId, platformUsername } = req.body;

      if (!platform || !platformUserId) {
        return res.status(400).json({ error: "Platform and platform user ID are required" });
      }

      const existing = await storage.getLinkedAccountByPlatform(userId, platform);
      if (existing) {
        return res.status(400).json({ error: "This platform is already linked to your account" });
      }

      const verificationCode = storage.generateVerificationCode();
      
      const account = await storage.createLinkedAccount({
        userId,
        platform,
        platformUserId,
        platformUsername,
        verificationCode,
        verificationStatus: 'pending'
      });

      res.json({ 
        ...account, 
        message: `Add "${verificationCode}" to your ${platform} profile bio to verify ownership` 
      });
    } catch (error) {
      console.error("Link account error:", error);
      res.status(500).json({ error: "Failed to link account" });
    }
  });

  app.post("/api/user/verify-linked-account/:id", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user?.id || user?.claims?.sub;
      const accountId = parseInt(req.params.id);

      const accounts = await storage.getLinkedAccounts(userId);
      const account = accounts.find(a => a.id === accountId);

      if (!account) {
        return res.status(404).json({ error: "Linked account not found" });
      }

      if (account.verificationStatus === 'verified') {
        return res.status(400).json({ error: "Account is already verified" });
      }

      const updated = await storage.updateLinkedAccount(accountId, {
        verificationStatus: 'verified',
        verifiedAt: new Date()
      });

      res.json({ ...updated, message: "Account verified successfully!" });
    } catch (error) {
      console.error("Verify account error:", error);
      res.status(500).json({ error: "Failed to verify account" });
    }
  });

  app.delete("/api/user/linked-accounts/:id", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user?.id || user?.claims?.sub;
      const accountId = parseInt(req.params.id);

      const accounts = await storage.getLinkedAccounts(userId);
      const account = accounts.find(a => a.id === accountId);

      if (!account) {
        return res.status(404).json({ error: "Linked account not found" });
      }

      await storage.deleteLinkedAccount(accountId);
      res.json({ message: "Account unlinked successfully" });
    } catch (error) {
      console.error("Unlink account error:", error);
      res.status(500).json({ error: "Failed to unlink account" });
    }
  });

  // Stats Verification & Tracking APIs
  app.get("/api/stats/verify/:gameId", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user?.id || user?.claims?.sub;
      let { gameId } = req.params;

      // Convert numeric game ID to string config ID if needed
      if (!isNaN(parseInt(gameId))) {
        const configId = await getGameConfigId(parseInt(gameId));
        if (configId) gameId = configId;
      }

      const result = await verifyLinkedAccountHasStats(userId, gameId);
      res.json(result);
    } catch (error) {
      console.error("Stats verification error:", error);
      res.status(500).json({ hasStats: false, message: "Failed to verify stats" });
    }
  });

  app.get("/api/stats/:gameId", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user?.id || user?.claims?.sub;
      let { gameId } = req.params;

      // Convert numeric game ID to string config ID if needed
      if (!isNaN(parseInt(gameId))) {
        const configId = await getGameConfigId(parseInt(gameId));
        if (configId) gameId = configId;
      }

      const stats = await getPlayerStatsForGame(userId, gameId);
      if (!stats) {
        return res.status(404).json({ error: "No stats found for this game" });
      }
      res.json(stats);
    } catch (error) {
      console.error("Fetch stats error:", error);
      res.status(500).json({ error: "Failed to fetch player stats" });
    }
  });

  app.post("/api/matches/:matchId/start-tracking", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user?.id || user?.claims?.sub;
      const matchId = parseInt(req.params.matchId);
      let { gameId } = req.body;

      // Convert numeric game ID to string config ID if needed
      if (typeof gameId === 'number' || !isNaN(parseInt(gameId))) {
        const configId = await getGameConfigId(parseInt(gameId));
        if (configId) gameId = configId;
      }

      // Check if game supports automatic tracking
      if (!isGameSupported(gameId)) {
        return res.status(400).json({ 
          error: "This game requires manual verification",
          supportsAutoTracking: false,
          message: "Use screenshot or Twitch stream verification for this game"
        });
      }

      const success = await captureMatchStartSnapshot(matchId, userId, gameId);
      if (!success) {
        return res.status(400).json({ error: "Could not capture start snapshot - ensure gaming account is linked" });
      }
      res.json({ message: "Match tracking started", supportsAutoTracking: true });
    } catch (error) {
      console.error("Start tracking error:", error);
      res.status(500).json({ error: "Failed to start match tracking" });
    }
  });

  app.post("/api/matches/:matchId/end-tracking", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as any;
      const userId = user?.id || user?.claims?.sub;
      const matchId = parseInt(req.params.matchId);
      let { gameId } = req.body;

      // Convert numeric game ID to string config ID if needed
      if (typeof gameId === 'number' || !isNaN(parseInt(gameId))) {
        const configId = await getGameConfigId(parseInt(gameId));
        if (configId) gameId = configId;
      }

      // Check if game supports automatic tracking
      if (!isGameSupported(gameId)) {
        return res.status(400).json({ 
          error: "This game requires manual verification",
          supportsAutoTracking: false,
          message: "Use screenshot or Twitch stream verification for this game"
        });
      }

      const success = await captureMatchEndSnapshot(matchId, userId, gameId);
      if (!success) {
        return res.status(400).json({ error: "Could not capture end snapshot" });
      }
      res.json({ message: "Match tracking ended", supportsAutoTracking: true });
    } catch (error) {
      console.error("End tracking error:", error);
      res.status(500).json({ error: "Failed to end match tracking" });
    }
  });

  app.post("/api/matches/:matchId/resolve", isAuthenticated, async (req, res) => {
    try {
      const matchId = parseInt(req.params.matchId);
      let { gameId } = req.body;
      
      // Convert numeric game ID to string config ID if needed
      if (gameId && (typeof gameId === 'number' || !isNaN(parseInt(gameId)))) {
        const configId = await getGameConfigId(parseInt(gameId));
        if (configId) gameId = configId;
      }

      // Check if game supports automatic resolution
      if (gameId && !isGameSupported(gameId)) {
        return res.status(400).json({ 
          error: "This game requires manual winner selection",
          supportsAutoTracking: false,
          message: "Automatic stat-based resolution not available for this game"
        });
      }

      const { winnerId, player1Score, player2Score } = await determineMatchWinner(matchId);
      
      if (!winnerId) {
        return res.status(400).json({ 
          error: "Could not determine winner - incomplete stats or tie",
          player1Score,
          player2Score
        });
      }

      res.json({ 
        winnerId, 
        player1Score, 
        player2Score,
        message: "Match resolved based on game stats"
      });
    } catch (error) {
      console.error("Match resolve error:", error);
      res.status(500).json({ error: "Failed to resolve match" });
    }
  });

  app.post("/api/matches/:matchId/payout", isAuthenticated, async (req, res) => {
    try {
      const matchId = parseInt(req.params.matchId);
      const { winnerId, wagerAmount } = req.body;

      const success = await processMatchPayout(matchId, winnerId, wagerAmount);
      if (!success) {
        return res.status(500).json({ error: "Payout processing failed" });
      }

      res.json({ message: "Payout processed successfully" });
    } catch (error) {
      console.error("Payout error:", error);
      res.status(500).json({ error: "Failed to process payout" });
    }
  });

  // ── Start.gg Events Proxy ──────────────────────────────────────────────
  app.get("/api/events/startgg", async (req, res) => {
    const token = process.env.STARTGG_API_KEY;
    const game = (req.query.game as string) || "";
    const perPage = Math.min(Number(req.query.perPage) || 20, 40);

    if (!token) {
      return res.status(200).json({ events: [], source: "none", message: "No STARTGG_API_KEY configured" });
    }

    const query = `
      query TournamentsByGame($perPage: Int, $game: String) {
        tournaments(query: {
          perPage: $perPage
          page: 1
          sortBy: "startAt asc"
          filter: {
            afterDate: ${Math.floor(Date.now() / 1000)}
            videogameName: $game
          }
        }) {
          nodes {
            id
            name
            slug
            startAt
            endAt
            numAttendees
            isOnline
            venueAddress
            countryCode
            primaryImage { url }
            events {
              id
              name
              numEntrants
              phases { id name }
            }
            tournaments { nodes { id } }
          }
        }
      }
    `;

    try {
      const resp = await fetch("https://api.start.gg/gql/alpha", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ query, variables: { perPage, game: game || null } }),
      });
      const data = await resp.json() as any;
      const nodes = data?.data?.tournaments?.nodes || [];
      const events = nodes.map((t: any) => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
        url: `https://www.start.gg/${t.slug}`,
        startAt: t.startAt,
        endAt: t.endAt,
        numAttendees: t.numAttendees,
        isOnline: t.isOnline,
        venue: t.venueAddress,
        country: t.countryCode,
        image: t.primaryImage?.url || null,
        events: (t.events || []).map((e: any) => ({ id: e.id, name: e.name, entrants: e.numEntrants })),
      }));
      res.json({ events, source: "startgg" });
    } catch (err) {
      res.status(500).json({ events: [], source: "error", message: String(err) });
    }
  });

  await seedDatabase();
  
  startTournamentScheduler();
  startNewsScheduler();
  startStatsPolling();

  return httpServer;
}

async function seedDatabase() {
  const currentGames = await storage.getGames();
  if (currentGames.length === 0) {
    // Seed Games
    await db.insert(schema.games).values([
      { name: "Fortnite", imageUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=1000", description: "Battle Royale" },
      { name: "Call of Duty: Warzone", imageUrl: "https://images.unsplash.com/photo-1593305841991-05c29736ce37?auto=format&fit=crop&q=80&w=1000", description: "FPS Action" },
      { name: "League of Legends", imageUrl: "https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?auto=format&fit=crop&q=80&w=1000", description: "MOBA Strategy" },
      { name: "Valorant", imageUrl: "https://images.unsplash.com/photo-1624138784181-dc7f5b75e52e?auto=format&fit=crop&q=80&w=1000", description: "Tactical Shooter" }
    ]);

    // Seed News & Memes
    await storage.createNews({
      title: "New Season Championship Announced",
      content: "The biggest tournament of the year is here! Prize pool $1,000,000. Join now.",
      imageUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=1000",
      source: "Esports Daily",
      isMeme: false
    });
    
    await storage.createNews({
      title: "When you miss the headshot",
      content: "Relatable gaming moment #42",
      imageUrl: "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&q=80&w=1000",
      source: "Meme Central",
      isMeme: true
    });

    // Seed Tournaments
    const gameList = await storage.getGames();
    await db.insert(schema.tournaments).values([
      { gameId: gameList[0].id, name: "Fortnite Weekly Cup", prizePool: 500, startTime: new Date(Date.now() + 86400000), description: "Weekly solo tournament." },
      { gameId: gameList[1].id, name: "Warzone Trio Showdown", prizePool: 1500, startTime: new Date(Date.now() + 172800000), description: "Bring your squad." },
    ]);

    // Seed Forum Categories
    await db.insert(schema.forumCategories).values([
      { name: "General Discussion", slug: "general", description: "Talk about anything esports." },
      { name: "Tournaments", slug: "tournaments", description: "Discuss upcoming and past tournaments." },
      { name: "Team Recruitment", slug: "recruitment", description: "Find teammates or players." },
    ]);

    // Seed Chat Rooms
    await storage.createChatRoom("General Lobby");
    await storage.createChatRoom("Matchmaking");
    await storage.createChatRoom("Strategy Talk");
    await storage.createChatRoom("LFG - Looking for Group");
    await storage.createChatRoom("Off-Topic");
  }
}
