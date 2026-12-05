# Netlify + Neon staging preparation

This branch is a non-production experiment based on PR #1. It has not been deployed to Netlify and does not configure DNS or production. Its global X-Robots-Tag deliberately sets noindex; do not promote this configuration unchanged to production.

The adapter routes /api/* to the existing portfolio API through a Netlify Function. netlify.toml also stages the blog proxy and the legacy and .html redirects. The existing API allows eleven-digit passcodes only when VERCEL_ENV is preview. For this Netlify experiment use a separate random ADMIN_PASSCODE of at least 16 characters; do not copy the Preview or production passcode. Set DATABASE_URL and ADMIN_PASSCODE in the Netlify UI with Functions scope and the intended staging context only. Never commit values to Git and never point staging at a production database.

The staged adapter and a backup/restore rehearsal have passed against disposable PostgreSQL in GitHub Actions. That is not a Netlify platform deployment and does not validate actual provider rewrites, proxy behavior, runtime environment variables, or domain settings.

Before requesting a staging deployment:
1. Obtain owner approval before creating a Netlify account or project if one is needed, or creating or connecting a database. Keep free plans and paid auto-recharge disabled. Use a separately isolated test database.
2. Connect only this branch to a separate Netlify staging site, never attach axentailabs.com or www.axentailabs.com. Configure the function-scoped staging secrets privately and use a strong passcode.
3. Confirm staging serves noindex, API status, login/logout and portfolio edits; compare a full source export by ID, every field, settings and order before and after a test restore. Remove any disposable test records.
4. Check all clean and legacy routes, 404 status, sitemap, robots, canonical tags, structured data and the blog proxy on the actual Netlify staging hostname. Verify that Netlify's platform preserves API paths and query strings, blog assets and redirects, and does not create redirect loops.
5. Keep production canonical metadata at https://www.axentailabs.com and test apex-to-www redirect behavior without changing the live domain. Remove staging noindex only in a separately reviewed production configuration. Do not reuse preview or staging database credentials in production.
6. Follow PRODUCTION-MIGRATION-PLAN.md for verified backup, restore, owner approval, cutover and rollback. This branch is not an approval to change production or merge PR #1.
