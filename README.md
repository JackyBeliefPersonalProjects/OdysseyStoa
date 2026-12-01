# OdysseyStoa

**Self-hosted showcase websites for merchants.** Publish products, services or anything else you offer on a clean, modern site, and collect inquiries from visitors. No online checkout: just beautiful listings and a contact form.

商家自行部署的开源展示型建站平台：快速搭建符合欧美审美的网站，发布商品或服务信息，访客浏览并发送询盘（不做在线交易）。

> Status: early (v0.1). One codebase, deployed as one independent site per merchant, with a
> *vertical pack* per kind of business (coffee shop, massage studio, matchmaking…).
> See [docs/PRD.md](docs/PRD.md), [docs/TECH-PLAN.md](docs/TECH-PLAN.md) and [docs/OPERATIONS.md](docs/OPERATIONS.md) (deployment and operations).

## Features (MVP)

- **Listing types with custom fields**: define "Property", "Service", "Menu item"… and their fields (number, select, multi-select, yes/no, link, date…) in the admin
- **Listings & categories** with drafts, versions, featured items, galleries
- **Public browse page** with filters on any field marked *filterable*
- **Block-based pages** (hero, rich text, listing grid, call to action, contact form)
- **Inquiries inbox** with email notifications (SMTP optional) and basic spam protection
- **SEO**: per-page meta, Open Graph, `sitemap.xml`, `robots.txt`, JSON-LD
- **Vertical packs**: one setting (`ODYSSEY_PACK`) picks the look, starter content, wording and schema.org types for a kind of business. Included: `general` and `coffee` (three themes, beans with roast level and tasting notes, drinks menu, limited collectibles with a countdown) and `matchmaking` (two themes, member profiles with age, height, weight, measurements, ethnicity, skin tone, languages and an optional video, consent kept for the admin only, an 18+ entry screen, adults-only validation)
- **Branches**: several locations per site, each with its own address, hours, contact buttons, products and theme. Visitors switch in the header; each branch has its own page at `/locations/<slug>`
- **Multilingual front end**: English, 繁體中文, Español (also 简体中文, 한국어, Русский), with `/es/…` style URLs, a language switcher, hreflang and per-language sitemap. Untranslated pages are left out of search engines instead of showing mixed languages
- **Spotlight (headline area)**: pick the items to push, with a badge, dates and a carousel, cards or banner layout
- **Visit us**: address, opening hours with a live "open now" status, directions; a "sold out" switch on every listing
- **Contact buttons**: WhatsApp, Telegram, WeChat (ID + QR code), LINE, KakaoTalk, phone, SMS, email, Instagram, Facebook, TikTok, 小红书, YouTube, X, Google Maps, placed in the header, footer or on listings
- **Phone-friendly editing**: custom fields get a real form (no JSON), with per-language values where needed
- **Export, import and backups**: move a whole site (all languages and media) between hosts and between SQLite and Postgres; encrypted scheduled backups, optionally to S3-compatible storage
- **Themes**: Classic and Midnight, plus an accent color; themes can replace whole layouts
- **Admin in English and 简体中文**
- **SQLite by default, Postgres optional**; migrations run automatically
- **Extensions**: add field types, blocks, collections, themes and Payload plugins without touching core ([docs/EXTENDING.md](docs/EXTENDING.md))

Built on [Next.js](https://nextjs.org) and [Payload CMS 3](https://payloadcms.com).

## Quick start (Docker)

```bash
git clone https://github.com/JackyBeliefPersonalProjects/OdysseyStoa.git
cd OdysseyStoa
./scripts/install.sh              # SQLite
# or
./scripts/install.sh --postgres   # Postgres
```

Open http://localhost:3000/admin and create the first account (it becomes the admin).
An empty site starts with the active pack's sample content, which you can edit or replace.

Data lives in Docker volumes (`odysseystoa-data`, `odysseystoa-media`, and `odysseystoa-pg` for Postgres).
To upgrade: `git pull && docker compose up -d --build` (add `-f docker-compose.yml -f docker-compose.postgres.yml` for Postgres).

If Docker Hub is slow or blocked, build from a mirror:
`docker compose build --build-arg NODE_IMAGE=<mirror>/library/node:22-bookworm-slim`.

## Development

Requires Node 22+ and pnpm.

```bash
pnpm install
cp .env.example .env
pnpm dev            # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server (schema changes are pushed to the dev DB automatically) |
| `pnpm build && pnpm start` | Production build |
| `pnpm typecheck` / `pnpm lint` / `pnpm test` | Checks |
| `pnpm generate:types` | Regenerate `src/payload-types.ts` after schema changes |
| `pnpm migrate:create <name>` | New SQLite migration (prefix with `DATABASE_URL=postgres://…` for Postgres) |
| `pnpm odyssey packs` | List vertical packs |
| `pnpm odyssey export site.ostoa` | Export the whole site (add `--private --passphrase …` to include inquiries) |
| `pnpm odyssey import site.ostoa [--replace]` | Import an export into this site |
| `pnpm odyssey seed [--replace]` | Load the active pack's sample content |
| `pnpm odyssey backup` | Take one encrypted backup now (see `BACKUP_*` in `.env.example`) |

Admins can also export and import from the API: `GET /api/odyssey/export`, `POST /api/odyssey/import`.

## Moving a site

1. On the old host: `pnpm odyssey export site.ostoa` (or download from `/api/odyssey/export`).
2. On the new host, with an empty database: `pnpm odyssey import site.ostoa`.

The archive holds every language and all media, and works between SQLite and Postgres.
Accounts are not exported: create the admin again on the new host.

The Docker image only contains the web server, so on a Docker install use the admin API
(log in, then `GET /api/odyssey/export` / `POST /api/odyssey/import` with the archive as the
`file` field) or run the CLI from a checkout pointed at the same `DATABASE_URL`. Scheduled
backups run inside the container when `BACKUP_ENABLED=true`.

## License

[MIT](LICENSE)
