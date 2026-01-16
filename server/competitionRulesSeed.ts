// Competition Rules Seed Data
// Rules sourced from 1v1Me, Players Lounge, Repeat.gg, Checkmate Gaming
// Updated January 2025 with latest platform rules

import type { InsertCompetitionRule } from "@shared/schema";

export const COMPETITION_RULES: InsertCompetitionRule[] = [
  // 1v1Me Rules (Now focused on esports staking as of Nov 2024)
  {
    organizer: "1v1me",
    gameId: "madden",
    format: "staking",
    title: "Madden NFL Esports Staking Rules",
    description: "Official 1v1Me rules for Madden NFL esports staking matches. Note: Wagering discontinued Nov 2024, now staking only.",
    eligibility: {
      minAge: 18,
      regions: ["US", "CA"],
      accountRequirements: ["Verified age and location", "1v1Me account"],
      stakingModel: true,
      note: "Staking is backing professional gamers, not playing yourself"
    },
    matchSettings: {
      quarters: 6,
      difficulty: "All-Pro",
      acceleratedClock: "20 seconds",
      injuries: "Off",
      weatherConditions: "Off",
      playbooks: "Any",
      customTeams: false,
      liveRefereeMonitored: true
    },
    scoringRules: {
      winCondition: "Higher score at end of game",
      tiebreaker: "Overtime",
      proofRequired: ["Live referee verification", "Game history"],
      resultsReview: "Trained referees review all matches"
    },
    disputeProcess: {
      timeToDispute: "Immediate - monitored live",
      requiredEvidence: ["Referee observation", "Screenshots if needed"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minStake: 1,
      platformFee: "Variable based on match",
      payoutMethod: "Account wallet"
    }
  },
  {
    organizer: "1v1me",
    gameId: "nba2k",
    format: "staking",
    title: "NBA 2K Esports Staking Rules",
    description: "Official 1v1Me rules for NBA 2K esports staking. Note: Wagering discontinued Nov 2024, now staking only.",
    eligibility: {
      minAge: 18,
      regions: ["US", "CA"],
      accountRequirements: ["Verified age and location", "1v1Me account"],
      stakingModel: true,
      note: "Staking is backing professional gamers, not playing yourself"
    },
    matchSettings: {
      quarterLength: "5 minutes",
      difficulty: "Superstar",
      allowQuits: false,
      gameMode: "Play Now Online",
      teamRatings: "Any",
      liveRefereeMonitored: true
    },
    scoringRules: {
      winCondition: "Higher score at end of regulation or overtime",
      quitRules: "Quitting forfeits the match",
      proofRequired: ["Live referee verification"]
    },
    disputeProcess: {
      timeToDispute: "Immediate - monitored live",
      requiredEvidence: ["Referee observation"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minStake: 1,
      platformFee: "Variable based on match",
      payoutMethod: "Account wallet"
    }
  },
  {
    organizer: "1v1me",
    gameId: "eafc",
    format: "staking",
    title: "EA FC Esports Staking Rules",
    description: "Official 1v1Me rules for EA FC esports staking. Note: Wagering discontinued Nov 2024, now staking only.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Verified age and location", "1v1Me account"],
      stakingModel: true
    },
    matchSettings: {
      halfLength: "6 minutes",
      difficulty: "World Class",
      gameMode: "Online Friendlies",
      teamRestrictions: "Real teams only, no custom",
      weather: "Clear",
      stadium: "Neutral",
      liveRefereeMonitored: true
    },
    scoringRules: {
      winCondition: "Higher score at end of 90 minutes + extra time",
      penalties: "If tied after extra time",
      ownGoal: "Counts for opponent"
    },
    disputeProcess: {
      timeToDispute: "Immediate - monitored live",
      resolution: "Admin review"
    },
    prizeInfo: {
      minStake: 1,
      platformFee: "Variable based on match",
      payoutMethod: "Account wallet"
    }
  },

  // Players Lounge Rules (Updated with 2025 Fair Play Policy)
  {
    organizer: "playerslounge",
    gameId: "cod",
    format: "1v1",
    title: "Call of Duty 1v1 Match Rules",
    description: "Players Lounge official rules for CoD competitive matches with Fair Play Policy (effective Jan 1, 2025)",
    eligibility: {
      minAge: 18,
      regions: ["US", "CA", "UK", "EU"],
      accountRequirements: ["Linked Activision account", "Battle.net or console verified"],
      restrictedStates: ["AZ", "AR", "CT", "DE", "FL", "IN", "LA", "MD", "MN", "MT", "SC", "SD", "TN", "WY"]
    },
    matchSettings: {
      mode: "Search and Destroy",
      rounds: 11,
      mapVoting: "Coin flip winner chooses map/side",
      timeBetweenRounds: "5 seconds",
      allowedWeapons: "All base weapons, no exploit attachments",
      streamingRequired: "For applicable matches - 720p minimum",
      vodRetention: "7 days public"
    },
    scoringRules: {
      winCondition: "First to 6 rounds",
      disconnectRule: "If within first 2 rounds, restart. Otherwise, counts as loss",
      lagRule: "Report within first round for potential restart"
    },
    disputeProcess: {
      timeToDispute: "15 minutes post-match",
      requiredEvidence: ["Video evidence is strongest", "Theater mode recording", "Screenshots"],
      escalation: "support@playerslounge.co",
      note: "Admin decisions are final",
      fairPlayPolicy: {
        prohibitedConduct: ["Cheating tools", "Exploits", "Smurfing", "Collusion", "Match fixing"],
        enforcement: "Account suspension or permanent ban"
      }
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

  // Repeat.gg Rules (Updated 2025)
  {
    organizer: "repeatgg",
    gameId: "valorant",
    format: "tournament",
    title: "Valorant Daily Tournament Rules",
    description: "Repeat.gg official tournament rules for Valorant competitions (2025 update: 2 daily tournaments per game, 5 games counted)",
    eligibility: {
      minAge: 13,
      minAgeForCash: 18,
      minAgeNote: "19 in Alabama and Nebraska",
      regions: ["NA", "EU", "APAC"],
      accountRequirements: ["Game ID linked to Repeat.gg account", "Email verified", "No smurf accounts"],
      rankRequirements: "Tournament-specific, only one rank-restricted tournament at a time"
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
  },

  // ============================================
  // CASH OUT GAMING ARENA STANDARD ESPORTS RULES
  // Official platform rules for all game categories
  // ============================================

  // SPORTS GAMES - Standard Rules
  {
    organizer: "cashout",
    gameId: "madden",
    format: "standard",
    title: "Madden NFL Standard Rules",
    description: "Official Cash Out Gaming Arena rules for Madden NFL matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Linked gaming platform account"],
      platformFeeInfo: "$0.50 platform fee charged to winner only"
    },
    matchSettings: {
      quarters: 6,
      quarterLength: "6 minutes",
      difficulty: "All-Madden",
      acceleratedClock: "20 seconds",
      injuries: "Off",
      fatigue: "On",
      weatherConditions: "Fair weather only",
      playbooks: "Official NFL playbooks only",
      customTeams: false,
      teamSelection: "Both players agree before match or random selection",
      quitPenalty: "Quitting = automatic loss and forfeit of wager"
    },
    scoringRules: {
      winCondition: "Higher score at end of regulation",
      overtime: "Standard NFL overtime rules",
      tiebreaker: "Overtime sudden death",
      verificationMethod: "Screenshot of final score or API stats if available"
    },
    disputeProcess: {
      timeToDispute: "30 minutes after match completion",
      requiredEvidence: ["Screenshot of final score", "Game history if available", "Stream VOD for wagers over $25"],
      resolution: "Admin review within 24 hours",
      escalation: "Contact support via platform"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)",
      tournamentEntry: "$2.50",
      payoutMethod: "Platform wallet (PayPal/Venmo withdrawal)"
    }
  },
  {
    organizer: "cashout",
    gameId: "nba2k",
    format: "standard",
    title: "NBA 2K Standard Rules",
    description: "Official Cash Out Gaming Arena rules for NBA 2K matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Linked gaming platform account"]
    },
    matchSettings: {
      quarters: 4,
      quarterLength: "5 minutes",
      difficulty: "Hall of Fame",
      gameMode: "Play Now Online or Head-to-Head",
      teamSelection: "Both players agree or use Team Rating limits",
      allowedTeams: "Current NBA teams only (no classic/all-time unless agreed)",
      fatigue: "On (Simulation)",
      injuries: "Off",
      quitPenalty: "Quitting = automatic loss"
    },
    scoringRules: {
      winCondition: "Higher score at end of regulation or overtime",
      overtime: "Standard NBA overtime (5 minutes)",
      verificationMethod: "Screenshot of final score"
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      requiredEvidence: ["Final score screenshot", "Game recap screen"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)",
      payoutMethod: "Platform wallet"
    }
  },
  {
    organizer: "cashout",
    gameId: "eafc",
    format: "standard",
    title: "EA FC (FIFA) Standard Rules",
    description: "Official Cash Out Gaming Arena rules for EA FC matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "EA account linked"]
    },
    matchSettings: {
      halfLength: "6 minutes",
      difficulty: "Competitive",
      gameMode: "Online Friendlies or Head-to-Head Seasons",
      teamSelection: "Real teams only, no custom squads unless agreed",
      weather: "Clear",
      stadium: "Neutral or agreed upon",
      legacyDefending: "Off",
      quitPenalty: "Quitting = automatic loss"
    },
    scoringRules: {
      winCondition: "Higher score at end of 90 minutes",
      extraTime: "Golden goal in extra time (first goal wins) OR full extra time if agreed",
      penalties: "If still tied after extra time",
      ownGoals: "Count for opponent",
      verificationMethod: "Screenshot of final score"
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      requiredEvidence: ["Final score screenshot"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },
  {
    organizer: "cashout",
    gameId: "mlbtheshow",
    format: "standard",
    title: "MLB The Show Standard Rules",
    description: "Official Cash Out Gaming Arena rules for MLB The Show matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Console account linked"]
    },
    matchSettings: {
      innings: 9,
      difficulty: "All-Star or Hall of Fame (agreed before match)",
      pitchSpeed: "Normal",
      quickCounts: "Off",
      guessedPitch: "Off",
      teamSelection: "Current MLB teams or agreed classic teams",
      quitPenalty: "Quitting = automatic loss"
    },
    scoringRules: {
      winCondition: "Higher score after 9 innings",
      extraInnings: "Play until winner determined",
      mercyRule: "10-run lead after 7 innings = early victory (optional)",
      verificationMethod: "Screenshot of final score (manual submission required)"
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      requiredEvidence: ["Final score screenshot", "Stream VOD for wagers over $25"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },

  // FIGHTING GAMES - Standard Rules
  {
    organizer: "cashout",
    gameId: "streetfighter",
    format: "standard",
    title: "Street Fighter 6 Standard Rules",
    description: "Official Cash Out Gaming Arena rules for Street Fighter 6 matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Capcom ID or console account linked"]
    },
    matchSettings: {
      format: "Best of 3 or Best of 5 (agreed before match)",
      roundsPerGame: 3,
      timeLimit: "99 seconds per round",
      characterSelection: "Any character, single pick or counterpick (agreed)",
      stageSelection: "Random or agreed upon",
      driveGauge: "Standard",
      modernControls: "Allowed unless agreed otherwise",
      quitPenalty: "Disconnecting = automatic loss"
    },
    scoringRules: {
      winCondition: "Win majority of games in set",
      roundWin: "Deplete opponent HP or higher HP at timeout",
      doubleKO: "Both players lose the round",
      verificationMethod: "Screenshot of match result (manual submission required)"
    },
    disputeProcess: {
      timeToDispute: "15 minutes",
      requiredEvidence: ["Screenshot of match results", "Stream VOD for wagers over $25"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },
  {
    organizer: "cashout",
    gameId: "mortalkombat",
    format: "standard",
    title: "Mortal Kombat 1 Standard Rules",
    description: "Official Cash Out Gaming Arena rules for Mortal Kombat 1 matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "WB Games or console account linked"]
    },
    matchSettings: {
      format: "Best of 3 or Best of 5 (agreed before match)",
      roundsPerGame: 2,
      timeLimit: "90 seconds per round",
      characterSelection: "Any character + Kameo, can counterpick between games",
      stageSelection: "Random or agreed upon",
      hazards: "Off for competitive (agreed before match)",
      quitPenalty: "Disconnecting = automatic loss"
    },
    scoringRules: {
      winCondition: "Win majority of games in set",
      roundWin: "Deplete opponent HP",
      fatalities: "Allowed but not required",
      verificationMethod: "Screenshot of match result (manual submission required)"
    },
    disputeProcess: {
      timeToDispute: "15 minutes",
      requiredEvidence: ["Screenshot of match results"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },

  // BATTLE ROYALE GAMES - Standard Rules
  {
    organizer: "cashout",
    gameId: "fortnite",
    format: "standard",
    title: "Fortnite Standard Rules",
    description: "Official Cash Out Gaming Arena rules for Fortnite matches, tournaments, and kill races.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Epic Games account linked"]
    },
    matchSettings: {
      mode: "Battle Royale Solo, Duos, or agreed mode",
      matchType: "Kill Race (most eliminations) or Placement Race",
      matchCount: "Best of 3 games or agreed upon",
      buildMode: "Standard Build or Zero Build (agreed before match)",
      region: "Same server region required",
      quitPenalty: "Leaving early = 0 kills for that game"
    },
    scoringRules: {
      killRace: "Most total eliminations across all games wins",
      placementRace: "Best average placement wins",
      tiebreaker: "Highest single-game eliminations",
      verificationMethod: "Screenshot of match stats (manual submission required)"
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      requiredEvidence: ["Match stats screenshots", "Stream VOD for wagers over $25"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },
  {
    organizer: "cashout",
    gameId: "pubg",
    format: "standard",
    title: "PUBG Standard Rules",
    description: "Official Cash Out Gaming Arena rules for PUBG matches, tournaments, and kill races.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Steam or console account linked"]
    },
    matchSettings: {
      mode: "Battle Royale (Solo, Duo, or Squad)",
      matchType: "Kill Race or Placement Race",
      matchCount: "Best of 3 games",
      perspective: "FPP or TPP (agreed before match)",
      map: "Random or agreed upon",
      region: "Same server region required",
      quitPenalty: "Leaving early = 0 kills for that game"
    },
    scoringRules: {
      killRace: "Most total kills across all games",
      placementRace: "Best average placement",
      tiebreaker: "Highest single-game kills, then best placement",
      verificationMethod: "Screenshot of match stats or API stats"
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      requiredEvidence: ["Match stats screenshots"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },
  {
    organizer: "cashout",
    gameId: "warzone",
    format: "standard",
    title: "Call of Duty: Warzone Standard Rules",
    description: "Official Cash Out Gaming Arena rules for Warzone matches, tournaments, and kill races.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Activision account linked"]
    },
    matchSettings: {
      mode: "Battle Royale, Resurgence, or Plunder (agreed before match)",
      matchType: "Kill Race (most eliminations)",
      matchCount: "Best of 3 games",
      loadouts: "Any loadouts allowed",
      region: "Same server region required",
      quitPenalty: "Leaving early = 0 kills for that game"
    },
    scoringRules: {
      winCondition: "Most total kills across all games",
      tiebreaker: "Highest single-game kill count, then best placement",
      verificationMethod: "Screenshot of match stats or API stats"
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      requiredEvidence: ["Match stats screenshots", "COD Tracker link if available"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },

  // TACTICAL SHOOTER GAMES - Standard Rules
  {
    organizer: "cashout",
    gameId: "cs2",
    format: "standard",
    title: "Counter-Strike 2 Standard Rules",
    description: "Official Cash Out Gaming Arena rules for CS2 matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Steam account linked", "Prime status recommended"]
    },
    matchSettings: {
      format: "Competitive 1v1 or 5v5",
      mapSelection: "Veto system or coin flip for 1v1",
      mapPool: ["Dust2", "Mirage", "Inferno", "Nuke", "Ancient", "Anubis", "Vertigo"],
      rounds: "MR12 (first to 13 rounds)",
      overtime: "MR3 overtime if tied",
      sideSelection: "Knife round or coin flip",
      serverSettings: "128 tick, competitive settings",
      quitPenalty: "Disconnecting = automatic loss"
    },
    scoringRules: {
      winCondition: "First team/player to 13 rounds",
      overtime: "Win by 2 in MR3 overtime",
      verificationMethod: "Match scoreboard screenshot or Steam match history"
    },
    disputeProcess: {
      timeToDispute: "15 minutes",
      requiredEvidence: ["Scoreboard screenshot", "Steam match ID"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },
  {
    organizer: "cashout",
    gameId: "valorant",
    format: "standard",
    title: "Valorant Standard Rules",
    description: "Official Cash Out Gaming Arena rules for Valorant matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Riot account linked"]
    },
    matchSettings: {
      format: "Competitive 1v1 (custom) or 5v5",
      mapSelection: "Veto system or agreed upon",
      mapPool: ["Bind", "Haven", "Split", "Ascent", "Icebox", "Breeze", "Fracture", "Pearl", "Lotus", "Sunset"],
      rounds: "First to 13 rounds",
      overtime: "Win by 2",
      agentSelection: "Unique agents per team",
      sideSelection: "Coin flip or knife round equivalent",
      quitPenalty: "Disconnecting = automatic loss"
    },
    scoringRules: {
      winCondition: "First team to 13 rounds",
      overtime: "Win by 2 in overtime",
      verificationMethod: "Match scoreboard screenshot or Tracker.gg link"
    },
    disputeProcess: {
      timeToDispute: "15 minutes",
      requiredEvidence: ["Scoreboard screenshot", "Tracker.gg match link"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },
  {
    organizer: "cashout",
    gameId: "cod",
    format: "standard",
    title: "Call of Duty Multiplayer Standard Rules",
    description: "Official Cash Out Gaming Arena rules for Call of Duty multiplayer matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Activision account linked"]
    },
    matchSettings: {
      format: "1v1 or Team matches",
      modes: ["Search and Destroy (Bo11)", "Hardpoint", "Control", "Kill Confirmed"],
      mapSelection: "Agreed upon or veto system",
      scoreLimit: "Mode dependent (S&D: first to 6)",
      timeLimit: "Standard competitive settings",
      restrictedItems: "No banned/GA'd items in competitive",
      quitPenalty: "Disconnecting = automatic loss"
    },
    scoringRules: {
      winCondition: "Achieve score/round limit or higher score at time limit",
      verificationMethod: "Match scoreboard screenshot or API stats"
    },
    disputeProcess: {
      timeToDispute: "15 minutes",
      requiredEvidence: ["Scoreboard screenshot"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },
  {
    organizer: "cashout",
    gameId: "rainbow6",
    format: "standard",
    title: "Rainbow Six Siege Standard Rules",
    description: "Official Cash Out Gaming Arena rules for Rainbow Six Siege matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Ubisoft account linked"]
    },
    matchSettings: {
      format: "5v5 or 1v1 custom",
      rounds: "First to 4 rounds (Bo7) or agreed upon",
      mapSelection: "Veto system",
      mapPool: "Competitive map pool",
      operatorBans: "Standard competitive bans",
      attackerDefender: "Swap after 3 rounds",
      quitPenalty: "Disconnecting = automatic loss"
    },
    scoringRules: {
      winCondition: "First team to win 4 rounds",
      overtime: "Secure area overtime rules",
      verificationMethod: "Match scoreboard screenshot"
    },
    disputeProcess: {
      timeToDispute: "15 minutes",
      requiredEvidence: ["Scoreboard screenshot", "R6 Tracker link"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },
  {
    organizer: "cashout",
    gameId: "battlefield6",
    format: "standard",
    title: "Battlefield Standard Rules",
    description: "Official Cash Out Gaming Arena rules for Battlefield matches and kill races.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "EA account linked"]
    },
    matchSettings: {
      format: "Kill Race or Score Race",
      matchType: "Same server, same team or opposing teams",
      matchCount: "Best of 3 rounds or single extended match",
      mode: "Conquest, Breakthrough, or agreed mode",
      region: "Same server required",
      quitPenalty: "Leaving early = forfeit"
    },
    scoringRules: {
      killRace: "Most kills in agreed time/rounds",
      scoreRace: "Highest total score",
      tiebreaker: "K/D ratio, then score",
      verificationMethod: "End of round screenshot (manual submission required)"
    },
    disputeProcess: {
      timeToDispute: "30 minutes",
      requiredEvidence: ["Screenshot of scoreboard"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },

  // MOBA GAMES - Standard Rules
  {
    organizer: "cashout",
    gameId: "lol",
    format: "standard",
    title: "League of Legends Standard Rules",
    description: "Official Cash Out Gaming Arena rules for League of Legends matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Riot account linked"]
    },
    matchSettings: {
      format: "5v5 Summoner's Rift or 1v1 Howling Abyss",
      mapSelection: "Summoner's Rift (5v5) or Howling Abyss (1v1)",
      mode: "Tournament Draft (5v5) or Blind Pick (1v1)",
      bans: "5 bans per team in Tournament Draft",
      version: "Current live patch",
      quitPenalty: "Disconnecting without team vote = loss",
      remakeRules: "If disconnect in first 3 minutes, remake allowed"
    },
    scoringRules: {
      standard5v5: "Destroy enemy Nexus",
      duel1v1: "First blood, first to 100 CS, or first tower wins",
      verificationMethod: "End game screenshot or OP.GG match history"
    },
    disputeProcess: {
      timeToDispute: "15 minutes",
      requiredEvidence: ["End game screenshot", "OP.GG or match history link"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },
  {
    organizer: "cashout",
    gameId: "dota2",
    format: "standard",
    title: "Dota 2 Standard Rules",
    description: "Official Cash Out Gaming Arena rules for Dota 2 matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Steam account linked"]
    },
    matchSettings: {
      format: "5v5 or 1v1 Mid",
      mode: "Captains Mode (5v5) or All Pick (1v1)",
      bans: "Captains Mode draft with bans",
      version: "Current live patch",
      server: "Agreed upon region",
      quitPenalty: "Abandoning = automatic loss",
      pauseRules: "5 minute pause limit per team"
    },
    scoringRules: {
      standard5v5: "Destroy enemy Ancient",
      duel1v1: "First blood, first to 2 kills, or first tower wins",
      verificationMethod: "Match ID and DOTABUFF/OpenDota link"
    },
    disputeProcess: {
      timeToDispute: "15 minutes",
      requiredEvidence: ["Match ID", "DOTABUFF or OpenDota link"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },

  // OTHER GAMES - Standard Rules
  {
    organizer: "cashout",
    gameId: "rocketleague",
    format: "standard",
    title: "Rocket League Standard Rules",
    description: "Official Cash Out Gaming Arena rules for Rocket League matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Epic Games/Steam/Console account linked"]
    },
    matchSettings: {
      format: "1v1, 2v2, or 3v3",
      matchLength: "5 minutes",
      overtime: "Unlimited overtime (golden goal)",
      arena: "Standard competitive arenas",
      mutators: "None (default settings)",
      region: "Same server region required",
      series: "Best of 3 or Best of 5 (agreed before match)",
      quitPenalty: "Forfeiting or disconnecting = loss for that game"
    },
    scoringRules: {
      winCondition: "Most goals at end of regulation",
      overtime: "First goal wins (golden goal)",
      seriesWin: "Win majority of games in series",
      verificationMethod: "Match scoreboard screenshot or Rocket League Tracker"
    },
    disputeProcess: {
      timeToDispute: "15 minutes",
      requiredEvidence: ["Scoreboard screenshot", "RL Tracker link if available"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },
  {
    organizer: "cashout",
    gameId: "brawlstars",
    format: "standard",
    title: "Brawl Stars Standard Rules",
    description: "Official Cash Out Gaming Arena rules for Brawl Stars matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "Supercell ID linked"]
    },
    matchSettings: {
      format: "1v1 Showdown or 3v3 team modes",
      modes: ["Gem Grab", "Brawl Ball", "Heist", "Bounty", "Showdown"],
      modeSelection: "Agreed upon before match",
      maps: "Random or agreed upon",
      series: "Best of 3 or Best of 5",
      brawlerSelection: "Any unlocked brawler",
      quitPenalty: "Leaving = loss for that game"
    },
    scoringRules: {
      modeSpecific: "Mode-dependent win conditions",
      showdown: "Higher placement wins (1v1 same lobby)",
      teamModes: "Win the objective",
      verificationMethod: "Screenshot of match result (manual submission required)"
    },
    disputeProcess: {
      timeToDispute: "15 minutes",
      requiredEvidence: ["Screenshot of match results"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  },
  {
    organizer: "cashout",
    gameId: "marvelrivals",
    format: "standard",
    title: "Marvel Rivals Standard Rules",
    description: "Official Cash Out Gaming Arena rules for Marvel Rivals matches, tournaments, and wagers.",
    eligibility: {
      minAge: 18,
      regions: ["Worldwide"],
      accountRequirements: ["Cash Out account", "NetEase/Platform account linked"]
    },
    matchSettings: {
      format: "6v6 team matches or custom 1v1 modes",
      mode: "Standard Competitive (Domination, Convoy, Convergence)",
      modeSelection: "Map rotation or agreed upon",
      heroSelection: "Role queue or open queue (agreed)",
      roleLimit: "1 Vanguard, 2 Duelist, 2 Strategist recommended",
      series: "Best of 3 or Best of 5",
      quitPenalty: "Leaving = automatic loss"
    },
    scoringRules: {
      winCondition: "Complete objective or higher score at time",
      modeSpecific: "Domination: capture points, Convoy: push payload, Convergence: control zone",
      seriesWin: "Win majority of maps",
      verificationMethod: "Match scoreboard screenshot or API stats"
    },
    disputeProcess: {
      timeToDispute: "15 minutes",
      requiredEvidence: ["Scoreboard screenshot", "Marvel Rivals API match history"],
      resolution: "Admin review within 24 hours"
    },
    prizeInfo: {
      minWager: 1,
      maxWager: 500,
      platformFee: "$0.50 flat fee (winner pays)"
    }
  }
];
