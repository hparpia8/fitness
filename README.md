# Benchmate

Your gym companion. Log a PR between sets, one-handed. Three tabs: **Log**, **Plan** and **Records**. Works in airplane mode; syncs in the background if you create an account.

| Log | Records | Log, dark | Records, dark |
|---|---|---|---|
| ![Log screen](docs/design/log-light.png) | ![Records screen](docs/design/records-light.png) | ![Log screen in dark mode](docs/design/log-dark.png) | ![Records screen in dark mode](docs/design/records-dark.png) |

## Run it

```sh
npm install
npm run dev
```

No setup is needed: without Supabase variables the app keeps everything on the device. To turn sync on, copy `.env.example` to `.env.local` and fill it in.

## Check it

```sh
npm run typecheck && npm run lint && npm test
npm run build && npm run test:e2e
npm run test:sync
```

`test:sync` starts a real Postgres, Supabase Auth and PostgREST on your machine. It needs Linux x64 and Postgres 15+; CI runs it on every PR.

## How it fits together

- `src/domain`: what a lift is, which one is best, how input is read. No I/O.
- `src/data`: IndexedDB (Dexie). Every write also adds the row to an outbox, in one transaction.
- `src/sync`: empties the outbox into Supabase, then downloads what changed. Screens never wait for it.
- `src/screens`, `src/ui`: what you see.
- `supabase/migrations`: tables and row level security. `supabase/templates`: the emails.

Going live: [docs/launch.md](docs/launch.md). Product and design decisions: [PRODUCT.md](PRODUCT.md), [DESIGN.md](DESIGN.md).
