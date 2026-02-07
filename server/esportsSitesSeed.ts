import type { InsertEsportsSite } from "@shared/schema";

export const ESPORTS_SITES: InsertEsportsSite[] = [
  {
    slug: "gamersaloon",
    name: "GamerSaloon",
    description: "The original online gaming tournament platform. Play 1v1 matches and tournaments for real cash prizes across console and PC.",
    longDescription: "Founded in 2006, GamerSaloon is a pioneering esports platform with over 1.5 million registered users and $120+ million in total prizes paid out. Compete in daily cash tournaments, 1v1 head-to-head matches, and team competitions across all major gaming platforms. GamerSaloon uses a secure escrow system to hold entry fees until match results are verified, ensuring fair payouts every time.",
    logoUrl: "https://www.gamersaloon.com/images/gslogo.png",
    websiteUrl: "https://www.gamersaloon.com",
    referralUrl: "https://www.gamersaloon.com/refer/GGeezuz",
    founded: "2006",
    headquarters: "Royal Oak, Michigan",
    totalPrizesPaid: "$120M+",
    registeredUsers: "1.5M+",
    platforms: ["Xbox Series X/S", "Xbox One", "PS5", "PS4", "Nintendo Switch", "PC", "iOS Mobile"],
    paymentMethods: ["Credit/Debit Card", "PayPal", "Bitcoin"],
    competitionTypes: ["1v1 Head-to-Head", "Multiplayer Tournaments", "Team Matches", "Team Tournaments", "Daily Cash Tournaments"],
    gameIds: [
      "madden", "eafc", "nba2k",
      "cod", "warzone", "fortnite", "valorant", "cs2", "pubg",
      "rocketleague", "lol",
      "mortalkombat",
    ],
    entryFeeRange: "$5.50 - $100+",
    prizeRange: "$10 - $5,000+",
    features: {
      escrowPayments: "Secure escrow holds funds until match is verified",
      mobileApp: "iOS and Android apps with real-time notifications",
      twitchIntegration: "Stream matches directly on Twitch",
      dailyTournaments: "New tournaments posted every day",
      flexibleScheduling: "Set your own match times for head-to-head",
      firstDepositBonus: "Up to 200% match on first deposit",
      shoutbox: "Challenge other players and talk trash",
      dotCityGaming: "In-house competitive esports team (DCG)"
    },
    pros: [
      "Established platform with 19 years of operation",
      "Over $120 million in prizes paid out",
      "Secure escrow payment system",
      "Multiple gaming platforms supported",
      "Daily tournaments with flexible scheduling",
      "Mobile app for on-the-go gaming",
      "Twitch integration for streaming",
      "Up to 200% first deposit bonus"
    ],
    cons: [
      "Experienced players can be tough for beginners",
      "Customer service response times can be slow",
      "Limited to mainstream game titles",
      "Match verification delays possible"
    ],
    rating: 85,
    featured: true,
    active: true,
  },
];
