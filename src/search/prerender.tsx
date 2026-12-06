import { renderToString, renderToStaticMarkup } from 'react-dom/server';
import App from '../App';
import { PortfolioApp } from '../portfolio/PortfolioApp';
import { CONTACT_INFO } from '../data/portfolioData';
import { pages, missingPage, origin, type Page } from './pages';
import logo from '../assets/images/0BB3492B-F314-44D3-BEB0-48FA1559EF8C.png';

export { pages, missingPage };
export { sitemap } from './pages';
const organization = origin + '/#organization';
const founder = origin + '/about#founder';
const site = origin + '/#website';

function graph(page: Page) {
  const url = origin + page.path;
  const pageId = url + '#page';
  const nodes: Record<string, unknown>[] = [
    { '@type': 'Organization', '@id': organization, name: 'AxentAI Labs', url: origin + '/',
      email: CONTACT_INFO.email, logo: origin + logo, founder: { '@id': founder }, sameAs: [CONTACT_INFO.agencyLinkedIn] },
    { '@type': 'Person', '@id': founder, name: 'Shivam Kushwaha', url: origin + '/about', worksFor: { '@id': organization },
      sameAs: ['https://www.producthunt.com/@shivam_kushwaha16'] },
    { '@type': 'WebSite', '@id': site, name: 'AxentAI Labs', url: origin + '/', publisher: { '@id': organization } },
    { '@type': page.path === '/about' ? 'AboutPage' : page.guide?.kind === 'ContactPage' ? 'ContactPage' : 'WebPage',
      '@id': pageId, url, name: page.title, description: page.description, inLanguage: 'en', isPartOf: { '@id': site } }
  ];
  if (page.path !== '/') {
    nodes.push({ '@type': 'BreadcrumbList', '@id': url + '#breadcrumbs', itemListElement:
      [ ['Home', origin + '/'], [page.title, url] ].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  }
  if (page.guide?.kind === 'Service' || (page.serviceId && !['all', 'influencer-marketing', 'account-management'].includes(page.serviceId))) {
    nodes.push({ '@type': 'Service', '@id': url + '#service', name: page.title, description: page.description, provider: { '@id': organization }, url });
  }
  if (page.guide?.kind === 'Article') {
    nodes.push({ '@type': 'Article', '@id': url + '#article', headline: page.title, description: page.description,
      author: { '@id': organization }, publisher: { '@id': organization }, mainEntityOfPage: { '@id': pageId } });
  }
  if (page.guide) {
    const [name, text] = page.guide.faq;
    nodes.push({ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: [{ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } }] });
  }
  return { '@context': 'https://schema.org', '@graph': nodes };
}

export function renderDocument(page: Page, env: Record<string, string>) {
  const title = page.title + ' | AxentAI Labs';
  const url = origin + page.path;
  const image = origin + logo;
  const missing = page === missingPage;
  const head = renderToStaticMarkup(<>
    <title>{title}</title>
    <meta name="description" content={page.description} />
    <meta name="robots" content={missing || env.VERCEL_ENV === 'preview' ? 'noindex, follow' : 'index, follow'} />
    {!missing && <link rel="canonical" href={url} />}
    <meta property="og:site_name" content="AxentAI Labs" />
    <meta property="og:type" content={page.guide?.kind === 'Article' ? 'article' : 'website'} />
    <meta property="og:title" content={title} /><meta property="og:description" content={page.description} />
    {!missing && <meta property="og:url" content={url} />}
    <meta property="og:image" content={image} />
    <meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content={title} />
    <meta name="twitter:description" content={page.description} /><meta name="twitter:image" content={image} />
    <meta name="google-site-verification" content={env.GOOGLE_SITE_VERIFICATION || 'LZEp4NrlB1nyfSY1-tKg2yRx355TTWyyj7pP8JuQD0Q'} />
    {env.BING_SITE_VERIFICATION && <meta name="msvalidate.01" content={env.BING_SITE_VERIFICATION} />}
    {!missing && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph(page)).replace(/</g, '\\u003c') }} />}
  </>);
  const body = renderToString(page.path === '/portfolio' ? <PortfolioApp /> : <App page={page} />);
  return { head, body };
}
