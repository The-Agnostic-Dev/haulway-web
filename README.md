# Haulway web

> Haulway is a made-up company. This is a demo product: no real shops, riders or money.

The web app of Haulway: shops book and follow deliveries, operations runs the day, support answers questions, and recipients track their parcel without an account.

It has no database. Everything comes from [`haulway-api`](https://github.com/The-Agnostic-Dev/haulway-api), and money goes to banks through [`haulway-payouts`](https://github.com/The-Agnostic-Dev/haulway-payouts).

## Start it

You need Node 22 and a running `haulway-api` on port 5127 (`docker compose up` in that repository).

```sh
cp .env.example .env.local
npm ci
npm run dev       # http://localhost:5128
```

Or `docker compose up --build`.

Sign in with one of the demo accounts of the API, such as `bukky@haulway.test` (a shop), `ops@haulway.test`, `support@haulway.test`, `finance@haulway.test` or `admin@haulway.test`. The password is `haulway-demo`.

## Checks

```sh
npm run typecheck
npm run lint
npm test          # unit tests, no API needed
npm run build
```

## Where things are

| Folder             | What is in it                                       |
| ------------------ | --------------------------------------------------- |
| `src/app/m`        | Pages for shops                                     |
| `src/app/ops`      | Pages for operations and finance                    |
| `src/app/support`  | Pages for the support desk                          |
| `src/app/t/[code]` | Public tracking                                     |
| `src/app/files`    | Passes CSV files on from the API                    |
| `src/features`     | Forms, tables, server actions and rules, by subject |
| `src/components`   | Building blocks without knowledge of the business   |
| `src/lib`          | API client, session, money, dates, words            |

More in [docs/architecture.md](docs/architecture.md) and [docs/writing-pages.md](docs/writing-pages.md).
