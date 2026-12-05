# AxentAI Labs search audit

Inspected main at b3d9948 on 4 December 2026. The public site uses Vite and React, an Express portfolio API and a Vercel rewrite to a separately hosted publication.

| Check | Baseline observation | Change to verify |
| --- | --- | --- |
| Raw responses | The home, about, blog alias and invented /missing-seo-check-41 paths returned the same 15,366-byte document after the domain redirect. The root was empty. The missing URL returned 200. | Generate route-specific HTML and serve a real 404. |
| Host | The apex returned 308 to www. The exact production vercel.app alias separately returned 200. | Use the requested apex URLs in output. Coordinate the Vercel domain switch with the owner. Only the exact production alias should redirect in project rules. |
| Discovery | The sitemap listed three www URLs. Service navigation used fragments or buttons. /blogs already returned an HTML index and linked articles. | Give existing services paths, keep the blog proxy, link articles and consolidate overlapping intent. |
| Head | The source contained both home and blog og:url values. Static tags, React Helmet and direct DOM writes all managed metadata. The production og:image URL returned 404. | Emit one set of tags per document and use a build-resolved image. |
| Identity and claims | The Person schema included an organization profile. There are pre-existing launch entries, external post links and testimonials, but no supplied customer attribution or conversion evidence for new results claims. | Link the founder's own profile, keep the portfolio as the evidence destination and publish no invented outcomes. |
| Hero and accessibility | Home H1 was “Scale your brand across the world”; the About headline was an H2. An opaque opening overlay covered the home content for 1.15 seconds. | Describe the service in the H1, give About a page heading and reveal the hero on first paint. |
| Robots | Wildcard access already permitted public pages and disallowed /api/. | Preserve this policy. Change the sitemap origin. |
| International | One English site was observed, with no localized editions. | Serve one English canonical for each intent across all target markets. |

Production Search Console coverage, real-user Core Web Vitals, private analytics, domain ownership and Vercel project settings require owner access. A successful HTTP check alone does not establish Google indexing or inclusion in an AI answer.
