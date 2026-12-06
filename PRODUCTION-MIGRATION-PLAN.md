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


## Credential incident: coordinated parent-branch rotation

The staging role credential appeared in a computer-use tool result. The owner reports that the staging branch credential was rotated and Netlify staging was updated; a later deployment read the 38-record portfolio, but that does not prove the old credential was rejected. Neon documents that ordinary child branches inherit parent role passwords when created, unless the protected-branch exception applies. Treat the original Vercel-managed parent role as potentially exposed until verified or rotated. Do not print, copy into Git, share in chat, or test the old secret against a production endpoint.

1. Before changing anything, identify the affected parent branch and role, every Vercel environment, integration-generated variable and deployment that might use the role, and the owner of each consumer. Inspect names, scopes and references only; do not expose values. Determine whether the live website actually uses the database. If that cannot be established, assume rotation could interrupt it.
2. Verify the protected backup and rollback contacts, agree on a maintenance window and explicit owner approval. Prepare the exact settings screens and identify who will enter replacement secrets. Snapshot the existing deployment identifiers and variable names and scopes, but never their values. Stop if the previous working connection cannot be restored securely.
3. After approval, have the owner reset the affected parent role password in Neon and privately copy the new parent connection string into every identified Vercel secret context that actually uses that parent. Do not paste it in chat or logs; never substitute the staging or restore branch string. Resetting the role can invalidate existing connections before clients are updated. If other child branches inherited the exposed password, assess and rotate them individually as needed.
4. Redeploy only the affected environments with the owner-approved release procedure. Check API status, authorized login and logout, a portfolio read and the expected 38-record baseline without logging credentials. Confirm that the old credential is rejected using a secure controlled method that never prints it, and verify current values are not included in client bundles or build logs. Stop if any check fails.
5. If the new configuration fails, restore service using the provider's approved credential recovery procedure and redeploy the last known good code; do not restore or reuse the exposed password. Keep editing disabled until the owner verifies access and data. Review incident access logs and remove temporary credential material.

## RankmyBlog provider resolution

The provider dashboard identifies 28 published blogs, Automatic publishing and an apex-domain connection. Public responses for the blog index and an article contained `noindex, follow` and apex canonicals; the apex redirects to www. The dashboard inspection found no separate canonical or indexing control. Future-post instructions now use `https://www.axentailabs.com`, but that does not alter generated canonical tags. Do not delete or recreate the blog, disable automatic publishing, change DNS, or rewrite HTML blindly.

Ask the owner to send RankmyBlog support this request: "The blog at https://www.axentailabs.com/blogs returns noindex, follow and canonical URLs on https://axentailabs.com, which redirects to www. Please enable indexing and set https://www.axentailabs.com/blogs as the canonical base while preserving all published posts and automatic publishing. Please explain how to test the proxy on a staging hostname without redirecting to the live domain."

After the provider responds, verify the blog index and representative article response bodies, canonical URLs, robots directives, assets, nested routes, redirects and sitemap with both browsers and crawlers. Verify that staging remains noindex and no provider changes affect schedules or article count. Any provider change that alters the live website requires the owner's explicit approval.


### Vercel-managed integration inventory

On 6 December, the Neon resource `axentai-portfolio-preview` displayed one connected Vercel project (`shivam-kushwaha-agency`), and the visible integration-managed PostgreSQL environment variables were scoped to Preview. The current live deployment on `main` was `HBL1f41qQyBagAtJa8WEQiDvCqCV`; older preview deployments remain in the project. The current production API previously returned 404; this does not prove every historical or external consumer is unaffected. Netlify staging has a separate branch connection and was reported rotated. Finish checking all integration-linked and external consumers and record the exact preview deployment(s) to restore before rotation; do not represent this partial inventory as exhaustive.

Vercel's native Neon rotation guidance says a reset invalidates the current password immediately and connected consumers must be redeployed; environment variable changes do not alter existing deployments. Confirm the integration propagated the new hidden variable without revealing it, redeploy only intended preview(s), and test their data. If the reset or sync fails, use Neon to issue another fresh password and update the affected integration and redeploy the approved preview; never fall back to the exposed password. Do not redeploy or modify the live production deployment as part of this procedure without separate owner approval. See https://vercel.com/kb/guide/how-to-reset-a-secret-for-a-neon-integration and https://vercel.com/docs/environment-variables/managing-environment-variables.
