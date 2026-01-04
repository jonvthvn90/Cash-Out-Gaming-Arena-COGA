## Packages
framer-motion | Complex animations for match finding and page transitions
date-fns | Formatting dates for matches and forum posts
clsx | Utility for conditional classes
tailwind-merge | Utility for merging tailwind classes

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  display: ["var(--font-display)"],
  body: ["var(--font-body)"],
  mono: ["var(--font-mono)"],
}

API Assumptions:
- GET /api/matches (list active matches)
- POST /api/matches (create challenge)
- GET /api/news (fetch gaming news)
- GET /api/forum/threads (fetch discussions)
- GET /api/chat/messages (fetch chat history)
