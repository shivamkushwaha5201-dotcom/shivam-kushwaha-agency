# Deployment checklist
1. Review the PR and Vercel preview routes, including the blog, 404 and portfolio API.
2. Coordinate the domain cutover in Vercel. Production currently redirects apex to www while this branch emits apex canonicals. Set apex as primary and redirect www to apex before deploying, or retain www canonicals until that switch can be made.
3. Confirm the exact production Vercel alias redirects while preview URLs remain accessible and noindexed.
4. Confirm environment variables and search verification; test contact links and the existing admin workflow in a safe environment.
5. Merge after review and inspect deployed status codes, sitemap and search console. Roll back the deployment if checks fail.
