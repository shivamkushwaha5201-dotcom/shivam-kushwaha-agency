# Production migration and release checklist

Do not execute these steps or alter production until the owner explicitly approves the provider, database, configuration and release. The Neon database currently connected to Vercel is preview-only and must stay isolated.

## Choose the source and protect it

1. Inventory all portfolio data sources: the production backend and its durable volume (if any), the repository seed, and the preview database. Determine which is authoritative with the owner; the visible count of 38 alone is not proof of equality or that no newer records exist.
2. Freeze production writes during the final snapshot and cutover. Export a full consistent, timestamped backup of the authoritative dataset, including launch IDs, all fields, settings, ordering and metadata; protect the export and credentials. Retain a second copy and perform a restore rehearsal on an isolated database.
3. Compare source and target by ID and all normalized fields, counts, settings and content hashes. Investigate differences rather than replacing a newer dataset with the repository seed. Capture a pre-migration backup of any existing target.

## Stage and verify

4. Obtain separate approval before creating or connecting a production database. Use a separate production project/database and unique credentials; never reuse the preview database or preview passcode. Confirm the selected free tier permits commercial use and document limits, backup retention, restore procedure and spend controls.
5. Load the approved source into an isolated staging target using a transactional import. The existing API creates tables and inserts its bundled seed only when the portfolio row is absent; therefore import the verified authoritative JSON into the target row before exposing the application to it. Never delete or overwrite an existing target automatically.
6. Verify all original IDs and records and compare a canonicalized full export with the source, not just the 38-record count. Test a disposable record: create, edit, reload, delete and confirm the original snapshot remains unchanged. Test simultaneous independent updates and revoked and expired tokens; inspect logs without revealing credentials.
7. Confirm production authentication uses a separately generated strong secret meeting the production minimum; the 11-digit exception applies to Preview only. Set secrets through the chosen host's secret manager, restrict access and verify expiry, logout, lockout and monitoring. Check database TLS certificate verification and connection limits.

## Host and SEO compatibility

8. Evaluate Netlify Free as a commercial-use candidate, but do not assume a Vercel deployment is portable: implement and test an Express Functions adapter, API rewrites, build/publish settings, blog proxy, headers and clean URL behavior on a non-production site first. Free usage exhaustion pauses projects. Keep paid auto-recharge and paid plans disabled.
9. On staging verify all public pages, www canonical tags, structured data, sitemap, robots, blog routes, 404s, redirects and preview noindex; verify that apex redirects once to www without a loop. Test forms and booking through completion with agreed safe recipients, mobile layouts and Lighthouse.
10. Confirm search-console ownership, DNS/SSL readiness, usage alerts, backup/restore, operational ownership and rollback. Record evidence, exact commit and deployment ID. Keep the PR in draft while any blocking checks remain.

## Approved cutover and rollback

11. Only after explicit owner approval: freeze writes, take and validate the final authoritative backup, repeat the ID/field reconciliation, provision the separately approved production database and import the verified snapshot. Configure the production host with its new secret, validate the release using a private staging hostname, then switch DNS/domain settings as approved.
12. Monitor errors, login, portfolio reads, forms and redirects. If validation fails, stop writes, restore the prior host/domain route and the verified pre-cutover data snapshot; reconcile any post-cutover changes before reopening editing. Never point production back to the preview database.
