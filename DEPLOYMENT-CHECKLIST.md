# Deployment checklist

1. Review the PR and the Vercel preview, including all public pages, blog, 404 and portfolio API.
2. Keep the existing apex-to-www redirect and confirm that canonical links, sitemap, structured data and the www destination agree.
3. Confirm the production Vercel alias redirects and preview URLs remain accessible and noindexed.
4. Configure an approved durable backend for the portfolio API before enabling admin editing. Back up and migrate all existing portfolio data and verify credentials and session revocation in an isolated preview.
5. Confirm environment variables, search verification and contact links. Validate the deployment before any approved production release.
