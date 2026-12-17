// Words people type for a plugin that aren't in its name or its bots' names. Keyed by feature slug.
const ALIASES: Record<string, string> = {
  "welcome-and-goodbye": "greeting join leave message image card",
  "reaction-roles": "self assign button onboarding",
  moderator: "moderation automod ban kick mute raid spam filter",
  leveling: "levels xp rank ranking leaderboard",
  automations: "automate actions triggers",
  "custom-commands": "slash",
  "invite-tracker": "invites tracking",
  ticketing: "tickets support help desk",
  verification: "captcha verify gate alt accounts raid",
  "auto-roles": "autorole autoroles join role assign",
  polls: "vote voting",
  "embed-messages": "announcements editor",
  "audio-recording": "record voice podcast",
  reminders: "remind timer schedule",
  "statistics-channel": "stats counter member count",
  "temporary-channels": "temp voice join to create",
  "audit-logging": "logs log",
  birthdays: "bday",
  economy: "money currency coins casino",
  "music-queue": "songs player",
  "music-quiz": "guess the song game",
  "social-media-notifications": "youtube twitch tiktok instagram reddit twitter rss feed alerts",
  giveaways: "raffle contest prize lottery",
  "ai-bots": "artificial intelligence chatgpt claude chatbot characters image bot maker personalizer",
  "game-updates": "patch notes steam epic free games news",
  starboards: "star pin best messages highlights hall of fame",
};

export const searchText = (...parts: string[]) => [...parts, ...parts.map((p) => ALIASES[p] ?? ""), "bot plugin"].join(" ").toLowerCase();

const words = (s: string) => ` ${s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()}`;

// Every typed word has to start a word in the text, so "ai" doesn't find "raid".
export const matches = (text: string, query: string) => words(query).trim().split(" ").every((w) => words(text).includes(` ${w}`));
