import passport from "passport";
// @ts-ignore - passport-steam doesn't have types
import { Strategy as SteamStrategy } from "passport-steam";
import axios from "axios";
import type { Express, Request, Response } from "express";
import { storage } from "./storage";

const SITE_URL = process.env.REPLIT_DEV_DOMAIN 
  ? `https://${process.env.REPLIT_DEV_DOMAIN}` 
  : "http://localhost:5000";

interface SteamProfile {
  id: string;
  displayName: string;
  photos: { value: string }[];
  _json: {
    steamid: string;
    personaname: string;
    profileurl: string;
    avatar: string;
    avatarmedium: string;
    avatarfull: string;
    personastate: number;
    communityvisibilitystate: number;
    profilestate?: number;
    lastlogoff?: number;
    commentpermission?: number;
  };
}

interface XboxProfile {
  xuid: string;
  gamertag: string;
  gamerscore: number;
  displayPicRaw: string;
}

export function setupGamingOAuth(app: Express) {
  // ============================================
  // STEAM OAUTH (OpenID 2.0)
  // ============================================
  
  const steamApiKey = process.env.STEAM_API_KEY;
  
  if (steamApiKey) {
    passport.use('steam', new SteamStrategy({
      returnURL: `${SITE_URL}/auth/steam/callback`,
      realm: SITE_URL,
      apiKey: steamApiKey,
      passReqToCallback: true
    }, (req: Request, identifier: string, profile: SteamProfile, done: Function) => {
      return done(null, { identifier, profile });
    }));

    app.get('/auth/steam', (req, res, next) => {
      const user = req.user as any;
      if (!user) {
        return res.redirect('/login?error=auth_required&return=/settings');
      }
      (req.session as any).steamLinkUserId = user.id;
      passport.authenticate('steam')(req, res, next);
    });

    app.get('/auth/steam/callback', (req, res, next) => {
      passport.authenticate('steam', async (err: any, steamData: any) => {
        if (err || !steamData) {
          console.error('Steam auth error:', err);
          return res.redirect('/settings?error=steam_auth_failed');
        }

        try {
          const userId = (req.session as any).steamLinkUserId;
          if (!userId) {
            return res.redirect('/settings?error=session_expired');
          }

          const steamProfile = steamData.profile as SteamProfile;
          const steamId = steamProfile.id;
          const displayName = steamProfile.displayName;

          const existing = await storage.getLinkedAccountByPlatform(userId, 'steam');
          if (existing) {
            await storage.updateLinkedAccount(existing.id, {
              platformUserId: steamId,
              platformUsername: displayName,
              verificationStatus: 'verified',
              verifiedAt: new Date(),
            });
          } else {
            await storage.createLinkedAccount({
              userId,
              platform: 'steam',
              platformUserId: steamId,
              platformUsername: displayName,
              verificationStatus: 'verified',
              verifiedAt: new Date(),
            });
          }

          delete (req.session as any).steamLinkUserId;
          res.redirect('/settings?success=steam_linked');
        } catch (error) {
          console.error('Steam link error:', error);
          res.redirect('/settings?error=steam_link_failed');
        }
      })(req, res, next);
    });

    console.log('[GamingOAuth] Steam authentication enabled');
  } else {
    console.log('[GamingOAuth] Steam API key not configured - Steam linking disabled');
  }

  // ============================================
  // XBOX OAUTH (Microsoft Azure AD)
  // ============================================
  
  const xboxClientId = process.env.XBOX_CLIENT_ID;
  const xboxClientSecret = process.env.XBOX_CLIENT_SECRET;

  if (xboxClientId && xboxClientSecret) {
    app.get('/auth/xbox', (req, res) => {
      const user = req.user as any;
      if (!user) {
        return res.redirect('/login?error=auth_required&return=/settings');
      }
      (req.session as any).xboxLinkUserId = user.id;

      const authUrl = new URL('https://login.microsoftonline.com/consumers/oauth2/v2.0/authorize');
      authUrl.searchParams.set('client_id', xboxClientId);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('redirect_uri', `${SITE_URL}/auth/xbox/callback`);
      authUrl.searchParams.set('scope', 'XboxLive.signin offline_access');
      authUrl.searchParams.set('state', user.id);

      res.redirect(authUrl.toString());
    });

    app.get('/auth/xbox/callback', async (req, res) => {
      try {
        const { code, state } = req.query;
        const userId = (req.session as any).xboxLinkUserId || state;

        if (!code || !userId) {
          return res.redirect('/settings?error=xbox_auth_failed');
        }

        const tokenResponse = await axios.post(
          'https://login.microsoftonline.com/consumers/oauth2/v2.0/token',
          new URLSearchParams({
            client_id: xboxClientId,
            client_secret: xboxClientSecret,
            code: code as string,
            redirect_uri: `${SITE_URL}/auth/xbox/callback`,
            grant_type: 'authorization_code',
          }),
          { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
        );

        const accessToken = tokenResponse.data.access_token;

        const xblResponse = await axios.post(
          'https://user.auth.xboxlive.com/user/authenticate',
          {
            RelyingParty: 'http://auth.xboxlive.com',
            TokenType: 'JWT',
            Properties: {
              AuthMethod: 'RPS',
              SiteName: 'user.auth.xboxlive.com',
              RpsTicket: `d=${accessToken}`
            }
          },
          { headers: { 'Content-Type': 'application/json' } }
        );

        const xblToken = xblResponse.data.Token;
        const userHash = xblResponse.data.DisplayClaims?.xui?.[0]?.uhs;

        const xstsResponse = await axios.post(
          'https://xsts.auth.xboxlive.com/xsts/authorize',
          {
            RelyingParty: 'http://xboxlive.com',
            TokenType: 'JWT',
            Properties: {
              SandboxId: 'RETAIL',
              UserTokens: [xblToken]
            }
          },
          { headers: { 'Content-Type': 'application/json' } }
        );

        const xstsToken = xstsResponse.data.Token;
        const xuid = xstsResponse.data.DisplayClaims?.xui?.[0]?.xid;
        const gamertag = xstsResponse.data.DisplayClaims?.xui?.[0]?.gtg;

        const existing = await storage.getLinkedAccountByPlatform(userId as string, 'xbox');
        if (existing) {
          await storage.updateLinkedAccount(existing.id, {
            platformUserId: xuid || gamertag,
            platformUsername: gamertag,
            verificationStatus: 'verified',
            verifiedAt: new Date(),
          });
        } else {
          await storage.createLinkedAccount({
            userId: userId as string,
            platform: 'xbox',
            platformUserId: xuid || gamertag,
            platformUsername: gamertag,
            verificationStatus: 'verified',
            verifiedAt: new Date(),
          });
        }

        delete (req.session as any).xboxLinkUserId;
        res.redirect('/settings?success=xbox_linked');
      } catch (error: any) {
        console.error('Xbox auth error:', error.response?.data || error.message);
        res.redirect('/settings?error=xbox_link_failed');
      }
    });

    console.log('[GamingOAuth] Xbox authentication enabled');
  } else {
    console.log('[GamingOAuth] Xbox credentials not configured - Xbox linking disabled');
  }

  // ============================================
  // EPIC GAMES OAUTH
  // ============================================

  const epicClientId = process.env.EPIC_CLIENT_ID;
  const epicClientSecret = process.env.EPIC_CLIENT_SECRET;

  if (epicClientId && epicClientSecret) {
    app.get('/auth/epic', (req, res) => {
      const user = req.user as any;
      if (!user) {
        return res.redirect('/login?error=auth_required&return=/settings');
      }
      (req.session as any).epicLinkUserId = user.id;

      const authUrl = new URL('https://www.epicgames.com/id/authorize');
      authUrl.searchParams.set('client_id', epicClientId);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('scope', 'basic_profile');
      authUrl.searchParams.set('redirect_uri', `${SITE_URL}/auth/epic/callback`);
      authUrl.searchParams.set('state', user.id);

      res.redirect(authUrl.toString());
    });

    app.get('/auth/epic/callback', async (req, res) => {
      try {
        const { code, state } = req.query;
        const userId = (req.session as any).epicLinkUserId || state;

        if (!code || !userId) {
          return res.redirect('/settings?error=epic_auth_failed');
        }

        const credentials = Buffer.from(`${epicClientId}:${epicClientSecret}`).toString('base64');
        const tokenResponse = await axios.post(
          'https://api.epicgames.dev/epic/oauth/v2/token',
          new URLSearchParams({
            grant_type: 'authorization_code',
            code: code as string,
            redirect_uri: `${SITE_URL}/auth/epic/callback`,
          }),
          {
            headers: {
              'Authorization': `Basic ${credentials}`,
              'Content-Type': 'application/x-www-form-urlencoded'
            }
          }
        );

        const { access_token, account_id } = tokenResponse.data;

        const profileResponse = await axios.get(
          `https://api.epicgames.dev/epic/id/v2/accounts/${account_id}`,
          { headers: { Authorization: `Bearer ${access_token}` } }
        );

        const displayName = profileResponse.data.displayName || account_id;

        const existing = await storage.getLinkedAccountByPlatform(userId as string, 'epic');
        if (existing) {
          await storage.updateLinkedAccount(existing.id, {
            platformUserId: account_id,
            platformUsername: displayName,
            verificationStatus: 'verified',
            verifiedAt: new Date(),
          });
        } else {
          await storage.createLinkedAccount({
            userId: userId as string,
            platform: 'epic',
            platformUserId: account_id,
            platformUsername: displayName,
            verificationStatus: 'verified',
            verifiedAt: new Date(),
          });
        }

        delete (req.session as any).epicLinkUserId;
        res.redirect('/settings?success=epic_linked');
      } catch (error: any) {
        console.error('Epic auth error:', error.response?.data || error.message);
        res.redirect('/settings?error=epic_link_failed');
      }
    });

    console.log('[GamingOAuth] Epic Games authentication enabled');
  } else {
    console.log('[GamingOAuth] Epic credentials not configured - Epic linking disabled');
  }

  // ============================================
  // RIOT GAMES OAUTH (RSO - Riot Sign On)
  // ============================================

  const riotClientId = process.env.RIOT_CLIENT_ID;
  const riotClientSecret = process.env.RIOT_CLIENT_SECRET;

  if (riotClientId && riotClientSecret) {
    app.get('/auth/riot', (req, res) => {
      const user = req.user as any;
      if (!user) {
        return res.redirect('/login?error=auth_required&return=/settings');
      }
      (req.session as any).riotLinkUserId = user.id;

      const authUrl = new URL('https://auth.riotgames.com/authorize');
      authUrl.searchParams.set('client_id', riotClientId);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('redirect_uri', `${SITE_URL}/auth/riot/callback`);
      authUrl.searchParams.set('scope', 'openid');
      authUrl.searchParams.set('state', user.id);

      res.redirect(authUrl.toString());
    });

    app.get('/auth/riot/callback', async (req, res) => {
      try {
        const { code, state } = req.query;
        const userId = (req.session as any).riotLinkUserId || state;

        if (!code || !userId) {
          return res.redirect('/settings?error=riot_auth_failed');
        }

        const credentials = Buffer.from(`${riotClientId}:${riotClientSecret}`).toString('base64');
        const tokenResponse = await axios.post(
          'https://auth.riotgames.com/token',
          new URLSearchParams({
            grant_type: 'authorization_code',
            code: code as string,
            redirect_uri: `${SITE_URL}/auth/riot/callback`,
          }),
          {
            headers: {
              'Authorization': `Basic ${credentials}`,
              'Content-Type': 'application/x-www-form-urlencoded'
            }
          }
        );

        const { access_token } = tokenResponse.data;

        const accountResponse = await axios.get(
          'https://americas.api.riotgames.com/riot/account/v1/accounts/me',
          { headers: { Authorization: `Bearer ${access_token}` } }
        );

        const { puuid, gameName, tagLine } = accountResponse.data;
        const riotId = `${gameName}#${tagLine}`;

        const existing = await storage.getLinkedAccountByPlatform(userId as string, 'riot');
        if (existing) {
          await storage.updateLinkedAccount(existing.id, {
            platformUserId: puuid,
            platformUsername: riotId,
            verificationStatus: 'verified',
            verifiedAt: new Date(),
          });
        } else {
          await storage.createLinkedAccount({
            userId: userId as string,
            platform: 'riot',
            platformUserId: puuid,
            platformUsername: riotId,
            verificationStatus: 'verified',
            verifiedAt: new Date(),
          });
        }

        delete (req.session as any).riotLinkUserId;
        res.redirect('/settings?success=riot_linked');
      } catch (error: any) {
        console.error('Riot auth error:', error.response?.data || error.message);
        res.redirect('/settings?error=riot_link_failed');
      }
    });

    console.log('[GamingOAuth] Riot Games authentication enabled');
  } else {
    console.log('[GamingOAuth] Riot credentials not configured - Riot linking disabled');
  }

  // ============================================
  // STATS FETCHING ENDPOINTS
  // ============================================

  app.get('/api/gaming/steam/stats/:steamId', async (req, res) => {
    try {
      const { steamId } = req.params;
      
      if (!steamApiKey) {
        return res.status(503).json({ error: 'Steam API not configured' });
      }

      const profileResponse = await axios.get(
        `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${steamApiKey}&steamids=${steamId}`
      );

      const gamesResponse = await axios.get(
        `https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?key=${steamApiKey}&steamid=${steamId}&include_appinfo=1&include_played_free_games=1`
      );

      const player = profileResponse.data.response?.players?.[0];
      const games = gamesResponse.data.response?.games || [];

      const relevantGames = games.filter((g: any) => 
        ['Counter-Strike 2', 'Dota 2', 'PUBG', 'Rocket League'].some(
          name => g.name?.toLowerCase().includes(name.toLowerCase())
        )
      );

      res.json({
        profile: player,
        gameCount: games.length,
        totalPlaytime: games.reduce((sum: number, g: any) => sum + (g.playtime_forever || 0), 0),
        relevantGames: relevantGames.map((g: any) => ({
          appId: g.appid,
          name: g.name,
          playtime: g.playtime_forever,
          icon: g.img_icon_url
        }))
      });
    } catch (error: any) {
      console.error('Steam stats error:', error.message);
      res.status(500).json({ error: 'Failed to fetch Steam stats' });
    }
  });

  app.get('/api/gaming/auth-status', async (req, res) => {
    res.json({
      steam: !!steamApiKey,
      xbox: !!(xboxClientId && xboxClientSecret),
      epic: !!(epicClientId && epicClientSecret),
      riot: !!(riotClientId && riotClientSecret),
      psn: false,
      activision: false
    });
  });
}

export async function fetchSteamStats(steamId: string) {
  const steamApiKey = process.env.STEAM_API_KEY;
  if (!steamApiKey) return null;

  try {
    const response = await axios.get(
      `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${steamApiKey}&steamids=${steamId}`
    );
    return response.data.response?.players?.[0] || null;
  } catch (error) {
    console.error('Failed to fetch Steam profile:', error);
    return null;
  }
}
