# Admin dashboard setup (Cloudflare Free)

The dashboard lives at `/admin.html`. It saves edits to a private D1 draft. The public site only reads `published_json`; pressing **Publish live** copies the saved draft into that field immediately. Publishing does not trigger a Pages build.

## One-time Cloudflare setup

1. The Cloudflare account has a D1 database named `prayagraj-cab-content`. Its ID is configured in `wrangler.toml` and the Pages project uses the `DB` binding.
2. If the database is recreated, replace `database_id` in `wrangler.toml` with the new database ID before deploying.
3. Apply the schema from the project root with `npx wrangler d1 migrations apply prayagraj-cab-content --remote`.
4. Add the `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` values as encrypted Pages Function secrets. Use a long unique admin password and a separate random session secret. Do not put either value in source control.
5. Deploy the Pages project with this folder as its output directory. Keep `_routes.json` in the deployed root so only `/api/*` requests use Functions and static site requests stay on the free static hosting path.

The dashboard drag-and-drop upload does not compile a `functions/` directory. Deploy with Git integration or Wrangler CLI instead. A Direct Upload Pages project can still be deployed with Wrangler and its `functions/` directory. Create the secrets with `npx wrangler pages secret put ADMIN_PASSWORD --project-name <pages-project-name>` and repeat for `ADMIN_SESSION_SECRET`.

For local development, configure a local D1 database and put test-only values in an untracked `.dev.vars` file. Never reuse the production admin password locally.

## What the dashboard manages

- Vehicle per-kilometre rates and vehicle image URLs.
- The full one-way route fare matrix for every car.
- Package fare labels.
- Blog posts, including title, date, category, image, summary, and post text.

The current static site uses multiple hard-coded fare labels. The global script updates the fleet cards, booking car selector, car detail hero rates, navigation rental links, package cards/pages, and the fare tables on car and package pages from published content. Existing static blog posts remain as the fallback until the first CMS publish.

The Free plan includes quotas for Pages Functions, D1, and R2. This setup stores image URLs rather than uploads, so it does not need R2 initially. Check Cloudflare usage before adding high-traffic features.
