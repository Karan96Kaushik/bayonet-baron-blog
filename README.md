# Oki

Personal journal of [Karan Kaushik](https://github.com/Karan96Kaushik) (Oki), a software engineer in London. The site is a Next.js app that reads published notes from a Notion database and is set up for AWS Amplify Hosting (SSR) at [blog.bayonetbaron.world](https://blog.bayonetbaron.world).

When `NOTION_TOKEN` or `NOTION_DATABASE_ID` is missing, the site serves four local sample posts so it builds and reads as a finished journal. Those samples are replaced entirely once Notion is configured. They are not mixed with live posts.

## Stack

- Next.js 15 App Router, React 19, TypeScript
- Tailwind CSS 4
- Notion as the CMS, via `@notionhq/client` (API `2025-09-03`: a database is queried through its data source)
- Node.js 22 (`.nvmrc` and `package.json` `engines`)
- AWS Amplify Hosting, platform `WEB_COMPUTE`, region `ap-south-1`

Pages revalidate every 60 seconds (`revalidate = 60`), so a newly published Notion page shows up without a redeploy.

## Local development

```bash
nvm use
npm ci
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm test
npm run lint
npm run build
```

## Notion

### 1. Create an internal integration

1. Open [Notion integrations](https://www.notion.so/my-integrations) and create an internal integration.
2. Copy the integration token. That value is `NOTION_TOKEN`.
3. On the database page, open the `•••` menu → **Connections** (or **Add connections**) and invite this integration. A token that cannot see the database will fail the query.

### 2. Database schema

Create a full-page database. Property names are case-sensitive.

| Property | Type | Required | Used for |
| --- | --- | --- | --- |
| Title | Title | Yes | Post title |
| Slug | Rich text | Yes | URL at `/writing/{slug}`. Normalized to lowercase kebab-case (`Retrieval is a product decision` becomes `retrieval-is-a-product-decision`). Must be unique among published posts. |
| Published | Checkbox | Yes | Only checked pages are public |
| Date | Date | Yes | Sort order and the byline. The start date is used. |
| Tags | Multi-select | No | Tag index and `/tags/{tag}` |
| Summary | Rich text | No | Deck under the title, cards, and the meta description |
| Cover | Files & media **or** URL | No | Hero image. If the property is empty, the page cover is used. If both are empty, the page draws a diagram. |

`Cover` is a single property, so pick one type:

- **Files & media** — upload an image, or paste an external file. Notion-hosted files are signed URLs that expire after about an hour. The site does not put those URLs in the HTML. It serves `/api/media/cover/{pageId}` and `/api/media/block/{blockId}`, which ask Notion for a fresh URL on a cache miss and then cache the bytes.
- **URL** — a stable `https` link, rendered directly.

`NOTION_DATABASE_ID` is the database id (the 32-character id in the database URL, with or without dashes) or the full database URL. The app loads that database, takes its first data source, and queries it. Share the database with the integration before the first build that has the token set.

### 3. What the renderer understands

Page body blocks: paragraphs, headings, bulleted and numbered lists, to-dos, toggles, quotes, callouts, code (Shiki, light and dark), images, video, dividers, bookmarks, embeds (YouTube, Vimeo, CodePen, Spotify; anything else becomes a link card), equations (KaTeX), tables, and columns. Nested blocks are included. Consecutive list items are grouped.

### 4. Environment variables

| Name | Where | Required |
| --- | --- | --- |
| `NOTION_TOKEN` | Server only | For live posts |
| `NOTION_DATABASE_ID` | Server only | For live posts |
| `NEXT_PUBLIC_SITE_URL` | Build time | No. Defaults to `https://blog.bayonetbaron.world`. Set it before `npm run build` if the canonical URL differs. |

Put them in `.env.local` for development. Do not commit tokens. `.env.production` is gitignored because Amplify writes it during the build.

## Amplify Hosting

Create the app in **Asia Pacific (Mumbai) `ap-south-1`**, connect this GitHub repository, and set the platform to **Next.js SSR / WEB_COMPUTE** (not static web). The build spec in the repo is `amplify.yml`. It installs Node 22, runs `npm ci`, copies `NOTION_*` and `NEXT_PUBLIC_*` into `.env.production`, and publishes the `.next` directory.

Amplify does not pass build environment variables through to the Next.js server runtime. The build step writes them into `.env.production` so server components, ISR, and the image proxy can read them when the app is serving traffic. Add the same variables in the Amplify console (App settings → Environment variables) before deploying. Also set the build image Node.js version to 22.

Build output directory: `.next`.

```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - nvm install 22
        - nvm use 22
        - node -v
        - npm ci
    build:
      commands:
        - env | grep -E '^(NOTION_|NEXT_PUBLIC_)' >> .env.production || true
        - npm run build
  artifacts:
    baseDirectory: .next
    files:
      - "**/*"
  cache:
    paths:
      - node_modules/**/*
      - .next/cache/**/*
```

Point `blog.bayonetbaron.world` at the Amplify app (domain management in the Amplify console) after the first successful deploy.

## Routes

| Path | Page |
| --- | --- |
| `/` | Home |
| `/writing` | All notes |
| `/writing/[slug]` | Note |
| `/tags` | Tag index |
| `/tags/[tag]` | Notes for one tag |
| `/about` | About |
| `/rss.xml` | RSS |
| `/sitemap.xml` | Sitemap |
| `/api/media/block/[blockId]` | Fresh Notion file bytes |
| `/api/media/cover/[pageId]` | Fresh cover bytes |
