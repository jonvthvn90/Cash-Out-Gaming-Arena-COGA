// Competition Rules Seed Data
// Rules sourced from 1v1Me, Players Lounge, Repeat.gg, Checkmate Gaming

import type { InsertCompetitionRule } from "@shared/schema";

export const COMPETITION_RULES: InsertCompetitionRule[] = [
  // 1v1Me Rules
  {
    organizer: "1v1me",
    gameId: "madden",
    format: "1v1",
    title: "Madden NFL 1v1 Wager Match Rules",
    description: "Official 1v1Me rules for Madden NFL head-to-head wager matches",
    eligibility: {
      minAge: 18,
      regions: ["US", "CA"],
      accountRequirements: ["Verified PSN/Xbox account", "Linked payment method"],
      wagersEnabled: true
    },
    matchSettings: {
      quarters: 6,
      difficulty: "All-Pro",
      acceleratedClock: "20 seconds",
      injuries: "Off",
      weatherConditions: "Off",
      playbooks: "Any",
      customTeams: false
    },
    scoringRules: {
      winCondition: "Higher score at end of game",
      tiebreaker: "Overtime",
      proofRequired: ["Final score screenshot", "Game history verification"]
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      requiredEvidence: ["Screenshots", "Video clip if available"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      wagersMin: 5,
      wagersMax: 500,
      platformFee: "10%"
    }
  },
  {
    organizer: "1v1me",
    gameId: "nba2k",
    format: "1v1",
    title: "NBA 2K 1v1 Wager Match Rules",
    description: "Official 1v1Me rules for NBA 2K head-to-head wager matches",
    eligibility: {
      minAge: 18,
      regions: ["US", "CA"],
      accountRequirements: ["Verified PSN/Xbox account", "Linked payment method"]
    },
    matchSettings: {
      quarterLength: "5 minutes",
      difficulty: "Superstar",
      allowQuits: false,
      gameMode: "Play Now Online",
      teamRatings: "Any"
    },
    scoringRules: {
      winCondition: "Higher score at end of regulation or overtime",
      quitRules: "Quitting forfeits the match",
      proofRequired: ["Final score screenshot"]
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      requiredEvidence: ["Screenshots", "Video evidence for major disputes"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      wagersMin: 5,
      wagersMax: 500,
      platformFee: "10%"
    }
  },
  {
    organizer: "1v1me",
    gameId: "eafc",
    format: "1v1",
    title: "EA FC 1v1 Wager Match Rules",
    description: "Official 1v1Me rules for EA FC head-to-head wager matches",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Verified PSN/Xbox/PC account"]
    },
    matchSettings: {
      halfLength: "6 minutes",
      difficulty: "World Class",
      gameMode: "Online Friendlies",
      teamRestrictions: "Real teams only, no custom",
      weather: "Clear",
      stadium: "Neutral"
    },
    scoringRules: {
      winCondition: "Higher score at end of 90 minutes + extra time",
      penalties: "If tied after extra time",
      ownGoal: "Counts for opponent"
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      resolution: "Admin review"
    },
    prizeInfo: {
      wagersMin: 5,
      wagersMax: 500,
      platformFee: "10%"
    }
  },

  // Players Lounge Rules
  {
    organizer: "playerslounge",
    gameId: "cod",
    format: "1v1",
    title: "Call of Duty 1v1 Ladder Match Rules",
    description: "Players Lounge official rules for CoD competitive matches",
    eligibility: {
      minAge: 18,
      regions: ["US", "CA", "UK", "EU"],
      accountRequirements: ["Linked Activision account", "Battle.net or console verified"]
    },
    matchSettings: {
      mode: "Search and Destroy",
      rounds: 11,
      mapVoting: "Coin flip winner chooses map/side",
      timeBetweenRounds: "5 seconds",
      allowedWeapons: "All base weapons, no exploit attachments"
    },
    scoringRules: {
      winCondition: "First to 6 rounds",
      disconnectRule: "If within first 2 rounds, restart. Otherwise, counts as loss",
      lagRule: "Report within first round for potential restart"
    },
    disputeProcess: {
      timeToDispute: "15 minutes post-match",
      requiredEvidence: ["Theater mode recording", "Screenshots"],
      escalation: "Tier 2 support within 48 hours"
    },
    prizeInfo: {
      entryFees: [5, 10, 25, 50, 100],
      platformFee: "15%",
      payoutMethod: "PayPal or site wallet"
    }
  },
  {
    organizer: "playerslounge",
    gameId: "warzone",
    format: "1v1",
    title: "Warzone 1v1 Kill Race Rules",
    description: "Players Lounge rules for Warzone kill race competitions",
    eligibility: {
      minAge: 18,
      regions: ["US", "CA", "UK", "EU"],
      accountRequirements: ["Linked Activision account"]
    },
    matchSettings: {
      mode: "Rebirth Resurgence or BR Solos",
      matchCount: 3,
      scoringType: "Total kills across matches",
      streamRequired: true
    },
    scoringRules: {
      winCondition: "Most total kills across all matches",
      tiebreaker: "Highest single-game kill count",
      proofRequired: ["Stream VOD", "Post-match stats screenshot"]
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      requiredEvidence: ["VOD with timestamp", "Stats screenshot"],
      resolution: "Admin review"
    },
    prizeInfo: {
      entryFees: [10, 25, 50],
      platformFee: "15%"
    }
  },

  // Repeat.gg Rules
  {
    organizer: "repeatgg",
    gameId: "valorant",
    format: "tournament",
    title: "Valorant Daily Tournament Rules",
    description: "Repeat.gg official tournament rules for Valorant competitions",
    eligibility: {
      minAge: 16,
      regions: ["NA", "EU", "APAC"],
      accountRequirements: ["Riot account linked", "Email verified"],
      rankRequirements: "Any rank eligible"
    },
    matchSettings: {
      mode: "Standard Competitive",
      maps: ["Bind", "Haven", "Split", "Ascent", "Icebox", "Breeze", "Fracture"],
      mapSelection: "Veto system",
      rounds: 24,
      sideSwap: 12
    },
    scoringRules: {
      winCondition: "First to 13 rounds",
      overtime: "Win by 2 rule",
      forfeit: "5 minutes late = forfeit"
    },
    disputeProcess: {
      timeToDispute: "15 minutes",
      requiredEvidence: ["In-game screenshot", "Match history link"],
      resolution: "Community moderators then admin escalation"
    },
    prizeInfo: {
      format: "Free entry daily tournaments",
      prizePool: "XP points redeemable for rewards",
      sponsoredEvents: "Periodic cash prizes"
    }
  },
  {
    organizer: "repeatgg",
    gameId: "lol",
    format: "tournament",
    title: "League of Legends Tournament Rules",
    description: "Repeat.gg official tournament rules for LoL competitions",
    eligibility: {
      minAge: 16,
      regions: ["NA", "EUW", "EUNE", "BR", "LAN", "LAS"],
      accountRequirements: ["Riot account linked", "Level 30+"],
      rankRequirements: "Tournament-specific"
    },
    matchSettings: {
      mode: "Tournament Draft",
      mapSelection: "Summoners Rift",
      bans: "5 per team",
      sideSelection: "Higher seed chooses"
    },
    scoringRules: {
      winCondition: "Destroy enemy Nexus",
      seriesFormat: "Bo1 groups, Bo3 playoffs",
      remake: "Before 3:00 if DC"
    },
    disputeProcess: {
      timeToDispute: "15 minutes",
      requiredEvidence: ["Match history", "Screenshots"],
      resolution: "Moderator review"
    },
    prizeInfo: {
      format: "Free + premium tournaments",
      prizePool: "Varies by event"
    }
  },
  {
    organizer: "repeatgg",
    gameId: "rocketleague",
    format: "2v2",
    title: "Rocket League 2v2 Tournament Rules",
    description: "Repeat.gg rules for Rocket League doubles tournaments",
    eligibility: {
      minAge: 13,
      regions: ["NA", "EU", "OCE"],
      accountRequirements: ["Epic/Steam account linked"]
    },
    matchSettings: {
      mode: "Soccar",
      length: "5 minutes",
      teamSize: "2v2",
      arena: "DFH Stadium or random"
    },
    scoringRules: {
      winCondition: "Higher score at end of match",
      overtime: "Golden goal (first to score)",
      seriesFormat: "Bo3 or Bo5 depending on round"
    },
    disputeProcess: {
      timeToDispute: "10 minutes",
      resolution: "Discord moderator review"
    },
    prizeInfo: {
      format: "Free daily tournaments",
      prizes: "Credits, items, or cash for premium events"
    }
  },

  // Checkmate Gaming Rules
  {
    organizer: "checkmategaming",
    gameId: "cs2",
    format: "1v1",
    title: "CS2 1v1 Arena Rules",
    description: "Checkmate Gaming official rules for CS2 1v1 matches",
    eligibility: {
      minAge: 18,
      regions: ["US", "CA", "EU"],
      accountRequirements: ["Steam account with CS2", "Prime status recommended"],
      banHistory: "VAC banned accounts not allowed"
    },
    matchSettings: {
      map: "Aim map or agreed upon map",
      rounds: "Bo21",
      weapons: "AWP, AK, M4 allowed",
      startingMoney: "$16000",
      overtime: "None - first to 11"
    },
    scoringRules: {
      winCondition: "First to 11 rounds",
      disconnectRule: "5 minute grace period",
      cheating: "Permanent ban and forfeit"
    },
    disputeProcess: {
      timeToDispute: "1 hour",
      requiredEvidence: ["Demo file", "Screenshots"],
      antiCheat: "Mandatory client-side anti-cheat"
    },
    prizeInfo: {
      wagersMin: 1,
      wagersMax: 1000,
      platformFee: "12%",
      payoutTime: "Within 24 hours"
    }
  },
  {
    organizer: "checkmategaming",
    gameId: "fortnite",
    format: "1v1",
    title: "Fortnite Box Fight Rules",
    description: "Checkmate Gaming rules for Fortnite box fight wagers",
    eligibility: {
      minAge: 16,
      regions: ["NAE", "NAW", "EU"],
      accountRequirements: ["Epic account linked", "2FA enabled"]
    },
    matchSettings: {
      mode: "Box Fight Creative Map",
      rounds: "Bo5",
      health: "100 HP + 50 Shield",
      weapons: "Pump shotgun, SMG",
      building: "Enabled"
    },
    scoringRules: {
      winCondition: "First to 3 wins",
      healOff: "Not allowed - must fight",
      camping: "Warning then forfeit"
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      requiredEvidence: ["Video recording mandatory"],
      resolution: "CMG dispute team review"
    },
    prizeInfo: {
      wagersMin: 5,
      wagersMax: 250,
      platformFee: "10%"
    }
  },
  {
    organizer: "checkmategaming",
    gameId: "dota2",
    format: "tournament",
    title: "Dota 2 Tournament Rules",
    description: "Checkmate Gaming rules for Dota 2 team tournaments",
    eligibility: {
      minAge: 16,
      regions: ["NA", "EU", "SEA", "CIS"],
      accountRequirements: ["Steam account", "Dota 2 profile public"]
    },
    matchSettings: {
      mode: "Captains Mode",
      pickOrder: "Standard CM",
      gameDuration: "No time limit",
      pause: "5 minutes per team total"
    },
    scoringRules: {
      winCondition: "Destroy Ancient",
      seriesFormat: "Bo1 Swiss, Bo3 Bracket",
      forfeitTime: "15 minutes late"
    },
    disputeProcess: {
      timeToDispute: "1 hour",
      requiredEvidence: ["Match ID", "Replay file"],
      resolution: "Admin team review"
    },
    prizeInfo: {
      entryFee: "Varies by tournament",
      prizePool: "$50 - $5000",
      platformFee: "10-15%"
    }
  },
  {
    organizer: "checkmategaming",
    gameId: "streetfighter",
    format: "1v1",
    title: "Street Fighter 6 Tournament Rules",
    description: "Checkmate Gaming rules for SF6 competitive matches",
    eligibility: {
      minAge: 16,
      regions: ["US", "EU", "Asia"],
      accountRequirements: ["Capcom ID linked"]
    },
    matchSettings: {
      mode: "Ranked/Battle Hub settings",
      rounds: "Bo3 per game",
      games: "Bo5 for finals",
      timer: "99 seconds",
      characters: "All characters allowed"
    },
    scoringRules: {
      winCondition: "Win majority of games in set",
      tiebreaker: "Additional game",
      disconnect: "Loss unless proven network issue"
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      requiredEvidence: ["Battle Log screenshot", "Video preferred"],
      resolution: "CMG FGC team review"
    },
    prizeInfo: {
      entryFee: [5, 10, 25],
      platformFee: "12%"
    }
  },
  {
    organizer: "checkmategaming",
    gameId: "brawlstars",
    format: "3v3",
    title: "Brawl Stars Team Tournament Rules",
    description: "Checkmate Gaming rules for Brawl Stars team competitions",
    eligibility: {
      minAge: 13,
      regions: ["Worldwide"],
      accountRequirements: ["Supercell ID linked", "Power League unlocked"]
    },
    matchSettings: {
      mode: "Rotating game modes",
      maps: "Current competitive map pool",
      bans: "1 ban per team",
      powerLevels: "Standardized to 9"
    },
    scoringRules: {
      winCondition: "Win majority of games in set",
      seriesFormat: "Bo5 throughout",
      latePenalty: "10 min late = forfeit"
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      requiredEvidence: ["Battle Log from game", "Screenshots"],
      resolution: "Mobile esports team review"
    },
    prizeInfo: {
      entryFee: "Free or $5-$25",
      prizePool: "Gems or cash",
      platformFee: "10%"
    }
  },
  {
    organizer: "1v1me",
    gameId: "mortalkombat",
    format: "1v1",
    title: "Mortal Kombat 1 Wager Rules",
    description: "1v1Me rules for Mortal Kombat 1 competitive matches",
    eligibility: {
      minAge: 17,
      regions: ["US", "CA"],
      accountRequirements: ["Verified console account"]
    },
    matchSettings: {
      mode: "Kompetitive",
      rounds: "Bo3 per game",
      games: "Bo5",
      timer: "90 seconds",
      fatalities: "Allowed but not required",
      kameos: "Any kameo allowed"
    },
    scoringRules: {
      winCondition: "Win majority of games",
      quitPenalty: "Automatic loss and potential ban"
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      requiredEvidence: ["Screenshot of results"],
      resolution: "Admin review"
    },
    prizeInfo: {
      wagersMin: 5,
      wagersMax: 100,
      platformFee: "10%"
    }
  },
  {
    organizer: "playerslounge",
    gameId: "pubg",
    format: "1v1",
    title: "PUBG Kill Race Rules",
    description: "Players Lounge rules for PUBG kill race matches",
    eligibility: {
      minAge: 18,
      regions: ["NA", "EU", "AS"],
      accountRequirements: ["Steam/Console account linked"]
    },
    matchSettings: {
      mode: "Duo vs Duo or Solo",
      matches: 3,
      perspective: "TPP or FPP (agreed upon)",
      region: "Same server region required"
    },
    scoringRules: {
      winCondition: "Most kills across 3 games",
      tiebreaker: "Highest single-game placement",
      proofRequired: ["Match history screenshots", "Stream VOD if wager > $50"]
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      resolution: "Admin review with stat verification"
    },
    prizeInfo: {
      entryFees: [10, 25, 50],
      platformFee: "15%"
    }
  }
];
