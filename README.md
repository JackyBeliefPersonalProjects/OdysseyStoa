# OdysseyStoa

**Self-hosted showcase websites for merchants.** Publish products, services or anything else you offer on a clean, modern site, and collect inquiries from visitors. No online checkout: just beautiful listings and a contact form.

商家自行部署的开源展示型建站平台：快速搭建符合欧美审美的网站，发布商品或服务信息，访客浏览并发送询盘（不做在线交易）。

> Status: early scaffold (v0.1). See [docs/PRD.md](docs/PRD.md) and [docs/TECH-PLAN.md](docs/TECH-PLAN.md).

## Features (MVP)

- **Listing types with custom fields**: define "Property", "Service", "Menu item"… and their fields (number, select, multi-select, yes/no, link, date…) in the admin
- **Listings & categories** with drafts, versions, featured items, galleries
- **Public browse page** with filters on any field marked *filterable*
- **Block-based pages** (hero, rich text, listing grid, call to action, contact form)
- **Inquiries inbox** with email notifications (SMTP optional) and basic spam protection
- **SEO**: per-page meta, Open Graph, `sitemap.xml`, `robots.txt`, JSON-LD
- **Themes**: Classic and Midnight, plus an accent color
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
Then create a **Listing type**, add a few **Listings**, and make a **Page** with the slug `home`.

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

## License

Not decided yet (MIT is proposed; see [docs/PRD.md](docs/PRD.md#5-开源协议提议mit)).
