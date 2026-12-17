# Alternatives to MEE6

MEE6 charges €12 a month for most of its plugins. [alternativestomee6.com](https://alternativestomee6.com) lists Discord bots that do the same jobs for free or for less, with prices, screenshots and our opinion of each one.

[![Website](https://img.shields.io/badge/site-alternativestomee6.com-0a0a0b)](https://alternativestomee6.com)
[![Discord](https://img.shields.io/badge/Discord-join%20the%20server-5865F2?logo=discord&logoColor=white)](https://discord.gg/CGDxnTQSTj)
[![License: GPL v3](https://img.shields.io/badge/license-GPL--3.0-blue)](LICENSE)

## Why this exists

MEE6 presents itself as a free bot that does everything, but over the years it has moved features people rely on behind a paywall. Its marketing targets people who are new to Discord, and many of them pay because they think MEE6 is the only complete bot.

If you use MEE6 and like it, that's your call. We think you should know what the free plan leaves out, and that running a server shouldn't need a monthly fee.

## Bots that replace most of MEE6

- [Sapphire](https://alternativestomee6.com/all-in-one-replacements/sapphire) has the most settings of the four and takes the longest to learn.
- [Dyno](https://alternativestomee6.com/all-in-one-replacements/dyno) is a safe pick for almost any server, except very large ones that lean heavily on moderation.
- [Atlas](https://alternativestomee6.com/all-in-one-replacements/atlas) looks like the old MEE6 dashboard and has a much better automation system.
- [Maki](https://alternativestomee6.com/all-in-one-replacements/maki) will feel familiar if you're used to the Dyno or MEE6 dashboard. We wouldn't use it for leveling.

## Replacements by plugin

Each page names the bots we'd use instead and what they cost. A few of the newer pages are still waiting for their first bot.

- Essentials: [Welcome & Goodbye](https://alternativestomee6.com/mee6-plugin-replacements/essentials/welcome-and-goodbye), [Reaction Roles](https://alternativestomee6.com/mee6-plugin-replacements/essentials/reaction-roles), [Moderator](https://alternativestomee6.com/mee6-plugin-replacements/essentials/moderator), [Leveling](https://alternativestomee6.com/mee6-plugin-replacements/essentials/leveling)
- Server management: [Automations](https://alternativestomee6.com/mee6-plugin-replacements/server-management/automations), [Custom Commands](https://alternativestomee6.com/mee6-plugin-replacements/server-management/custom-commands), [Invite Tracker](https://alternativestomee6.com/mee6-plugin-replacements/server-management/invite-tracker), [Ticketing](https://alternativestomee6.com/mee6-plugin-replacements/server-management/ticketing), [Verification](https://alternativestomee6.com/mee6-plugin-replacements/server-management/verification), [Auto-roles](https://alternativestomee6.com/mee6-plugin-replacements/server-management/auto-roles)
- Utilities: [Polls](https://alternativestomee6.com/mee6-plugin-replacements/utilities/polls), [Embed Messages](https://alternativestomee6.com/mee6-plugin-replacements/utilities/embed-messages), [Recording](https://alternativestomee6.com/mee6-plugin-replacements/utilities/audio-recording), [Reminders](https://alternativestomee6.com/mee6-plugin-replacements/utilities/reminders), [Statistics Channel](https://alternativestomee6.com/mee6-plugin-replacements/utilities/statistics-channel), [Temporary Channels](https://alternativestomee6.com/mee6-plugin-replacements/utilities/temporary-channels)
- More: [Audit Logging](https://alternativestomee6.com/mee6-plugin-replacements/audit-logging), [Birthdays](https://alternativestomee6.com/mee6-plugin-replacements/birthdays), [Economy](https://alternativestomee6.com/mee6-plugin-replacements/economy), [Music](https://alternativestomee6.com/mee6-plugin-replacements/music-queue), [Music Quiz](https://alternativestomee6.com/mee6-plugin-replacements/music-quiz), [Social Media Notifications](https://alternativestomee6.com/mee6-plugin-replacements/social-media-notifications), [Giveaways](https://alternativestomee6.com/mee6-plugin-replacements/giveaways), [AI Bots](https://alternativestomee6.com/mee6-plugin-replacements/ai-bots), [Game Updates](https://alternativestomee6.com/mee6-plugin-replacements/game-updates), [Starboards](https://alternativestomee6.com/mee6-plugin-replacements/starboards)

To take your members' levels with you, see [Moving off MEE6](https://alternativestomee6.com/resources-and-help-for-transitioning). You can also ask for help on [our Discord server](https://discord.gg/CGDxnTQSTj).

## Contributing

The easiest way to add a bot is the [suggestion form](https://alternativestomee6.com/suggest). Suggestions become issues in this repo with the `submission` label, and approved ones are published on the site.

You can also open a pull request that edits [`content/data.json`](content/data.json). Corrections are just as welcome, especially when a price has changed or a bot has gone downhill. Be honest and specific, and tell us if you're involved with the bot you're writing about.

## How the site works

It's a [Next.js](https://nextjs.org) app on [Vercel](https://vercel.com), styled with Tailwind CSS and [shadcn/ui](https://ui.shadcn.com). There's no database. The text is in [`content/data.json`](content/data.json), the screenshots are in [`public/showcase`](public/showcase), and every change is a commit.

Approved GitHub users can edit everything at `/admin`. Saving there commits to `main` and shows up on the live site right away without a redeploy. Edits made directly on GitHub take up to 5 minutes.

Suggestions appear in the same dashboard, where one click turns them into a draft. The issue closes when the draft is published or the suggestion is declined, and a decline can include a reason, which is posted as a comment.

The site used to be on GitBook. Old links still work, and the old pages are on the [`gitbook` branch](https://github.com/realCmdData/alternativestomee6/tree/gitbook).

### Run it locally

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # validates content/data.json and the markdown renderer
```

In development you don't need any environment variables. `/admin` opens without sign-in and saves to your local files.

### Configure the admin dashboard

Copy [`.env.example`](.env.example) to `.env.local`, or set these in Vercel:

| Variable | What it's for |
| --- | --- |
| `GITHUB_REPO` | The repo that holds the content, e.g. `realCmdData/alternativestomee6` |
| `GITHUB_TOKEN` | Fine-grained token limited to that repo, with **Contents** and **Issues** set to read and write |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | A [GitHub OAuth app](https://github.com/settings/developers) with the callback URL `https://<your-domain>/api/auth/callback` |
| `ADMIN_GITHUB_USERS` | Comma-separated GitHub usernames allowed into `/admin` |
| `AUTH_SECRET` | 32+ random characters for signing sessions (`openssl rand -base64 32`) |
| `NEXT_PUBLIC_SITE_URL` | The public URL, used in canonical links and the sitemap |
| `NEXT_PUBLIC_HCAPTCHA_SITEKEY`, `HCAPTCHA_SECRET` | [hCaptcha](https://dashboard.hcaptcha.com) keys for the suggestion form. Once both are set, every suggestion needs a solved captcha |

## License

[GPL-3.0](LICENSE). Not affiliated with MEE6 or any bot listed.
