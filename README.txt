HypeGo News permissions patch

Replace:
- app/api/forum/route.ts
- components/ForumTab.tsx

Rules:
- Creating News topics remains staff-only.
- Only owner and curator can edit/delete News topics and posts, and pin/lock News topics.
- Other forum sections retain the previous author/staff permissions.

Install from ~/Hypego-main:
  unzip -o HypeGo-news-permissions.zip -d .
  npm run build
