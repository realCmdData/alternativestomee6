# Alternatives to MEE6

**Free Discord bots that replace MEE6, plugin by plugin.** MEE6 charges €12 a month for 16 of its 26 plugins. [alternativestomee6.com](https://alternativestomee6.com) lists bots that do the same jobs for free or for a lot less: leveling, moderation, welcome messages, reaction roles, tickets, polls, music and more.

[![Website](https://img.shields.io/badge/site-alternativestomee6.com-0a0a0b)](https://alternativestomee6.com)
[![Discord](https://img.shields.io/badge/Discord-join%20the%20server-5865F2?logo=discord&logoColor=white)](https://discord.gg/CGDxnTQSTj)
[![License: GPL v3](https://img.shields.io/badge/license-GPL--3.0-blue)](LICENSE)

## Why this exists

MEE6 sells itself as a free bot that does everything, then moves the features people rely on behind a paywall. Its marketing aims at people who are new to running a Discord server, so many owners never learn that free alternatives exist. This site is the list we wish we'd had: honest reviews, real prices, and a note whenever a bot does something we don't like.

## Replace MEE6 completely

If you want one bot that covers most of what MEE6 does:

| Bot | Good for | Price |
| --- | --- | --- |
| [Sapphire](https://alternativestomee6.com/all-in-one-replacements/sapphire) | Experienced admins who want every setting | Free, optional branding €5 to €15/mo |
| [Dyno](https://alternativestomee6.com/all-in-one-replacements/dyno) | Almost any server, especially role-heavy ones | Free, Premium from $5/mo |
| [Atlas](https://alternativestomee6.com/all-in-one-replacements/atlas) | People who liked the old MEE6 dashboard | Free, Prime €5/mo |

## Replace one MEE6 plugin at a time

| MEE6 plugin | Paid on MEE6? | What to use instead |
| --- | --- | --- |
| [Welcome & Goodbye](https://alternativestomee6.com/mee6-plugin-replacements/essentials/welcome-and-goodbye) | Yes | ProBot, Welcomer |
| [Reaction Roles](https://alternativestomee6.com/mee6-plugin-replacements/essentials/reaction-roles) | Yes | Discord Onboarding, Maki |
| [Moderator](https://alternativestomee6.com/mee6-plugin-replacements/essentials/moderator) | Yes | Discord AutoMod, Sapphire, Wick, Zeppelin |
| [Leveling](https://alternativestomee6.com/mee6-plugin-replacements/essentials/leveling) | Yes | Lurkr, Polaris |
| [Automations](https://alternativestomee6.com/mee6-plugin-replacements/server-management/automations) | Yes | Atlas |
| [Custom Commands](https://alternativestomee6.com/mee6-plugin-replacements/server-management/custom-commands) | Yes | Atlas, Custom Command Bot |
| [Invite Tracker](https://alternativestomee6.com/mee6-plugin-replacements/server-management/invite-tracker) | Yes | Invite Management (Invi Bot), Invite Tracker |
| [Ticketing](https://alternativestomee6.com/mee6-plugin-replacements/server-management/ticketing) | Yes | Ticket King, Helper.gg, Tickety, Ticket Tool |
| [Polls](https://alternativestomee6.com/mee6-plugin-replacements/utilities/polls) | Yes | Dyno, EasyPoll |
| [Embed Messages](https://alternativestomee6.com/mee6-plugin-replacements/utilities/embed-messages) | Yes | Embed Generator, Atlas |
| [Recording](https://alternativestomee6.com/mee6-plugin-replacements/utilities/audio-recording) | 2 minutes free | Craig |
| [Reminders](https://alternativestomee6.com/mee6-plugin-replacements/utilities/reminders) | No | Dyno |
| [Statistics Channel](https://alternativestomee6.com/mee6-plugin-replacements/utilities/statistics-channel) | Yes | Statbot, ServerStats |
| [Temporary Channels](https://alternativestomee6.com/mee6-plugin-replacements/utilities/temporary-channels) | Yes | EmpyManager, TempVoice |
| [Audit Logging](https://alternativestomee6.com/mee6-plugin-replacements/audit-logging) | No | Logger |
| [Birthdays](https://alternativestomee6.com/mee6-plugin-replacements/birthdays) | No | Birthday Bot |
| [Economy](https://alternativestomee6.com/mee6-plugin-replacements/economy) | No | UnbelievaBoat |
| [Music](https://alternativestomee6.com/mee6-plugin-replacements/music-queue) | No | Jockie Music, Green-bot, Chip Bot |
| [Music Quiz](https://alternativestomee6.com/mee6-plugin-replacements/music-quiz) | No | Jockie Music, K-pop Music Quiz |
| [Social Media Notifications](https://alternativestomee6.com/mee6-plugin-replacements/social-media-notifications) | Yes | MonitoRSS, Pingcord, Sapphire |

Moving your members' levels off MEE6? See [Moving off MEE6](https://alternativestomee6.com/resources-and-help-for-transitioning) for export tools.

## Suggest a bot

Know a bot that belongs here? Use the [suggestion form](https://alternativestomee6.com/suggest). Every suggestion becomes an issue in this repo labelled `submission`, and approved ones go straight onto the site. You can also open a pull request that edits [`content/data.json`](content/data.json).

## How the site works

The site is a [Next.js](https://nextjs.org) app hosted on [Vercel](https://vercel.com), built with [shadcn/ui](https://ui.shadcn.com) components and Tailwind CSS. There's no database: all content lives in [`content/data.json`](content/data.json) and showcase images in [`public/showcase`](public/showcase).

- **Public pages** are generated statically at build time, so they load fast and rank well. Old GitBook URLs, including the `.md` versions, still work.
- **The admin dashboard** at `/admin` lets approved GitHub users add, edit, reorder and remove alternatives and upload carousel images. Saving creates a single commit on `main` and the live site shows it right away, without a redeploy. Content edited straight on GitHub shows up within 5 minutes.
- **Suggestions** from the public form become GitHub issues. The dashboard lists them, and one click turns a suggestion into a draft entry. Publishing it closes the issue. Declining closes it too, with an optional reason posted as a comment.
- **SEO**: per-page titles and descriptions that also feed the Open Graph and Twitter tags, canonical URLs, a sitemap, `robots.txt`, JSON-LD (`Organization`, `WebSite`, `BreadcrumbList`, `ItemList` and `SoftwareApplication`), a favicon and web app manifest, and an [`llms.txt`](https://alternativestomee6.com/llms.txt) index for AI assistants.

### Run it locally

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # validates content/data.json and the markdown renderer
```

Without any environment variables, `/admin` opens without sign-in in development and saves straight to your local files, which makes it easy to try changes.

### Configure the admin dashboard

Copy [`.env.example`](.env.example) to `.env.local`, or set these in Vercel:

| Variable | What it's for |
| --- | --- |
| `GITHUB_REPO` | The repo that holds the content, e.g. `realCmdData/alternativestomee6-web` |
| `GITHUB_TOKEN` | Fine-grained token limited to that repo, with **Contents** and **Issues** set to read and write |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | A [GitHub OAuth app](https://github.com/settings/developers) with the callback URL `https://<your-domain>/api/auth/callback` |
| `ADMIN_GITHUB_USERS` | Comma-separated GitHub usernames allowed into `/admin` |
| `AUTH_SECRET` | 32+ random characters for signing sessions (`openssl rand -base64 32`) |
| `NEXT_PUBLIC_SITE_URL` | The public URL, used in canonical links and the sitemap |
| `NEXT_PUBLIC_HCAPTCHA_SITEKEY`, `HCAPTCHA_SECRET` | [hCaptcha](https://dashboard.hcaptcha.com) keys for the suggestion form. Once both are set, every suggestion needs a solved captcha |

## Contributing

Pull requests are welcome, especially for prices that have changed or bots that have gone downhill. Keep reviews honest and specific, and say so if you're involved with a bot you're writing about.

## License

[GPL-3.0](LICENSE). Not affiliated with MEE6 or any bot listed.
