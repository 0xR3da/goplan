# GoPlan on Cloudflare (Pages + D1)

The whole app runs on Cloudflare Pages. The site is a static copy in `dist-cf/`. The API is one Pages Function,
`functions/api/[[path]].js`, which answers the same routes as `server.py` with the same JSON and status codes, from
a D1 database (Cloudflare's SQLite) bound as `DB`. The front end is unchanged: it reads `/api/catalog.js` and calls
the API with the `gp_session` cookie exactly as it does with `server.py`.

| File | What it does |
| --- | --- |
| `functions/api/[[path]].js` | The API (ES module, no dependencies). Only `/api/*` reaches it. |
| `wrangler.toml` | Project name, output folder (`dist-cf`), D1 binding `DB` → database `goplan`. |
| `tools/build_cf.py` | Copies the public site to `dist-cf/` (html, css, js, `img/`, `programs/`), plus a `404.html` and a `_routes.json`. It never copies `server.py`, `data/`, `tools/`, the database, SQL or `api/catalog.js`. It gives `index.html` the live site's title, "GoPlan", and its theme colour. |
| `tools/d1_sql.py` | Writes `dist-d1/schema.sql`, `seed.sql` and `drop.sql` from `data/`, then checks them against a database built by `server.py`. |

## Deploy with your own Cloudflare account

You need Node.js (for `npx wrangler`) and Python 3 (for the two scripts). Run these from the repository root:

```sh
npx wrangler login                                   # opens a browser; once per machine
npx wrangler d1 create goplan                        # once; it prints the database_id
#   put that id in wrangler.toml under [[d1_databases]] database_id (`npx wrangler d1 list` shows it again)
python3 tools/d1_sql.py                              # dist-d1/: the D1 SQL, checked against server.py's database
npx wrangler d1 execute goplan --remote --file dist-d1/schema.sql
npx wrangler d1 execute goplan --remote --file dist-d1/seed.sql
python3 tools/build_cf.py                            # dist-cf/: the public site only
npx wrangler pages deploy --branch main              # the site, functions/ and the D1 binding in wrangler.toml
```

- **`--branch`** must be the Pages project's production branch (here `main`). Without it, wrangler takes the
  current git branch name, and any branch other than the production one becomes a preview deployment
  (`<branch>.goplan.pages.dev`).
- **First deploy on a new account:** the Pages project has to exist. With wrangler 4.157,
  `npx wrangler pages project create goplan --production-branch main` hands over to Workers unless you pass
  `--force` once. After that, `pages deploy` goes straight to the Pages project.
- Load `schema.sql` into an empty database only: it creates the tables. To load again, see "Reset the data".
- After a change to `data/seed.sql` or `data/schema.sql`, run `tools/d1_sql.py` again. After a change to the site,
  run `tools/build_cf.py` again. Either way, deploy again.

## Run it locally (no account, nothing leaves the machine)

```sh
python3 tools/build_cf.py && python3 tools/d1_sql.py
npx wrangler d1 execute goplan --local --file dist-d1/schema.sql
npx wrangler d1 execute goplan --local --file dist-d1/seed.sql
npx wrangler pages dev --ip 127.0.0.1 --port 8788    # http://127.0.0.1:8788/
```

The local database lives in `.wrangler/state/` (git ignores it). Delete that folder to start over.

## Reset the data

```sh
npx wrangler d1 execute goplan --remote --file dist-d1/drop.sql     # drops every table; the database and its id stay
npx wrangler d1 execute goplan --remote --file dist-d1/schema.sql
npx wrangler d1 execute goplan --remote --file dist-d1/seed.sql
```

- For one student's plan only, use "Reset demo data" in the app (`POST /api/plan/reset`).
- To sign everyone out: `npx wrangler d1 execute goplan --remote --command "DELETE FROM sessions"`.
- To undo a mistake, D1 Time Travel restores the whole database to an earlier minute:
  `npx wrangler d1 time-travel restore goplan --timestamp=2026-11-29T10:00:00Z`. The free plan keeps 7 days.
- Leave out `--remote` (or use `--local`) to do the same on the local copy.

## What the free plan allows

These numbers come from Cloudflare's docs (pages read on 2026-11-29):

| Limit (free plan) | Value | Source |
| --- | --- | --- |
| Function (Workers) requests | 100,000 per day, reset at midnight UTC. Requests for static files are free and unlimited; only `/api/*` counts here. | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/) |
| CPU time per request | 10 ms | [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) |
| D1 rows read | 5 million per day | [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) |
| D1 rows written | 100,000 per day | [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) |
| D1 storage | 5 GB in total, 500 MB per database, 10 databases | [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) |
| D1 queries per request | 50 (a `DB.batch()` counts as one) | [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) |
| SQL statement length / bound parameters | 100 KB / 100 per query | [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) |
| Pages | 500 builds a month, 20,000 files, 25 MiB per file | [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) |

D1's daily limits reset at 00:00 UTC. Once one is reached, D1 queries fail until then and the API answers 500. Plan
saves then show the app's "The GoPlan server didn't answer" message, and page loads fall back to the app's built-in
data, as a static copy does. Rows read are counted as rows scanned, not rows returned, and a write
also counts once for each index it updates
([D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)).

**What GoPlan uses.** Measured on the local D1 with D1's own counters, on the seeded data (400 students):

| Request | Rows read | Rows written |
| --- | --- | --- |
| `GET /api/catalog.js` (every page load, sign-in and reload) | about 2,400 (2,397 signed out, 2,401 as a student) | 0 |
| `PUT /api/plan` (a plan change) | about 390 | 3 for one course moved; 1 if nothing changed |
| `POST /api/plan/reset` | about 180 | about 160 |
| `GET /api/university` | about 12,400 (all majors), 5,800 (one) | 0 |
| Sign-in, sign-out, `PUT /api/me` | 5 or fewer | 1 or 2 |
| Loading `seed.sql` (or a reset) | | about 48,000 (each plan row counts 3: the table and 2 indexes) |

- **Rows read are the first limit.** 5 million a day ÷ about 2,400 per page load is roughly **2,000 page loads a
  day**. It was about 17,100 rows (290 page loads a day) while `catalog.js` counted the footer's "course placements"
  (`counts.plan_courses`) with `COUNT(*)` over `plan_courses`, which reads all 14,706 rows. That number now comes
  from `plan_course_count`, a one-row table that two triggers on `plan_courses` keep exact. `schema.sql` creates it,
  so any database made from it keeps the count. `seed.sql` turns the triggers off while it loads and sets the count
  once at the end, so its 14,706 plan rows don't cost 14,706 more rows written. `drop.sql` drops it too. The footer is unchanged, and `tools/d1_sql.py`'s check and the
  side-by-side test both compare the counter with `COUNT(*)`. Measured on the local D1 with D1's own counters:
  17,102 rows before, 2,397 after, for the same signed-out page load. Past 2,000 page loads a day, move to Workers
  Paid.
- **Writes are not the limit.** A plan save rewrites only the rows that changed. The rows that result are exactly the
  ones `server.py`'s `index_plan` writes. Each course added to or removed from a plan also updates the counter row
  (one more row written). Moving a course to another semester doesn't.
- **Never write `plan_courses` with `INSERT OR REPLACE`**: a replace deletes the old row without firing the delete
  trigger, so the counter would drift. The function only uses `DELETE` and `INSERT ... ON CONFLICT DO UPDATE`.
- **One seed load or reset uses about half a day's free writes**, so two resets in one day reach the 100,000 limit.
- **CPU:** `catalog.js` takes about 3.6 ms of CPU on a warm isolate and about 8.5 ms on a cold one, measured in Node
  on the development machine. The free limit is 10 ms. If requests start failing for CPU time as the data grows, move
  to Workers Paid or let SQL build the catalog's JSON.
- The database is about 2.6 MB, far below the 500 MB limit.

## Differences from server.py

- **Same:** routes, status codes, JSON bodies (byte for byte, Python's `", "`/`": "` spacing included),
  `catalog.js`, cookie attributes and the rows written. A side-by-side test sends the same 69 requests to both and
  then compares the two databases.
- **Cookie:** `Secure` is added to the cookie when the request is https, and pages.dev is https only. `server.py`
  serves http only.
- **Errors server.py can't answer:** some requests make its handler raise, so the connection drops. These are a JSON
  body that isn't an object, unhashable or null course codes in a plan, and an email that isn't a string. Here they
  get 400 (404 for the email). Malformed JSON still gets 400, but the message is JavaScript's, not Python's.
- **HEAD and other methods on `/api/*`:** same status codes (405, 501), with a JSON body instead of Python's HTML
  error page.
- **Static files (Pages behaviour):**
  - `/index.html` redirects (308) to `/`.
  - Unknown paths get `404.html` with status 404.
  - Files are sent with `Cache-Control: public, max-age=0, must-revalidate` and an ETag, where `server.py` sends
    `no-store`. API answers are still `no-store`.
- **`counts`** for students, courses and exchange partners is taken from the rows `catalog.js` reads anyway, in the
  same transaction, and `plan_courses` from the counter row (`server.py` counts the rows). The numbers are the same.
- The catalog still says `"source": "sqlite"`, because `db.js` and `app.js` check for that value. D1 is SQLite.
