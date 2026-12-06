import { SERVICES_DATA } from '../data/portfolioData';
import { guides, type Guide } from './content';

export interface Page {
  path: string;
  title: string;
  description: string;
  serviceId?: string;
  guide?: Guide;
}

export function servicePath(id: string) {
  if (id === 'all') return '/services';
  if (id === 'product-hunt-launch') return '/product-hunt-launch';
  return '/services/' + id;
}

export const pages: Page[] = [
  { path: '/', title: 'Product Hunt Launch & SaaS Marketing Agency', description: 'AxentAI Labs helps SaaS and AI founders prepare Product Hunt launches, coordinate launch day and reach customers through founder-led marketing.' },
  { path: '/about', title: 'About Shivam Kushwaha and AxentAI Labs', description: 'Meet Shivam Kushwaha, founder of AxentAI Labs, and explore his approach to Product Hunt launches, founder positioning and organic distribution.' },
  { path: '/portfolio', title: 'Product Hunt Launch Portfolio', description: 'Explore the products in Shivam Kushwaha’s launch portfolio and follow the links to their Product Hunt listings.' },
  { path: '/privacy', title: 'Privacy Policy', description: 'Read how AxentAI Labs handles project inquiries, campaign information and customer data.' },
  { path: '/terms', title: 'Terms of Service', description: 'Review the terms for AxentAI Labs engagements, client responsibilities, campaign materials and service delivery.' },
  { path: '/services', serviceId: 'all', title: 'Growth Marketing Services', description: 'Explore launch preparation, founder positioning, social account management and creator partnerships for technology companies.' },
  { path: '/services/account-management', serviceId: 'account-management', title: 'LinkedIn and X Account Management', description: 'Compare company page and X account services for product announcements, ongoing publishing and community management.' },
  { path: '/services/influencer-marketing', serviceId: 'influencer-marketing', title: 'Creator Partnerships for Technology Brands', description: 'Explore creator discovery, campaign briefing and distribution services across LinkedIn, X and Instagram.' },
  ...SERVICES_DATA.map(s => ({
    path: servicePath(s.id), serviceId: s.id, title: s.id === 'product-hunt-launch' ? 'Product Hunt Launch Management Services' : s.title,
    description: s.description
  })),
  ...guides.map(guide => ({ path: guide.path, title: guide.heading, description: guide.description, guide }))
];

export const missingPage: Page = { path: '/404', title: 'Page not found', description: 'Find the AxentAI Labs service catalog, portfolio or contact page.' };

export function resolvePage(path: string) {
  return pages.find(p => p.path === (path.replace(/\/$/, '') || '/')) ?? missingPage;
}

// Preserve old shared fragment links. In-page anchors and the portfolio owner console stay local.
export function legacyPath(hash: string) {
  const id = hash.toLowerCase().replace(/^#\/?/, '');
  if (['about', 'portfolio', 'privacy', 'terms'].includes(id)) return '/' + id;
  if (['all-services', 'services-all'].includes(id)) return '/services';
  if (id === 'blogs') return '/blogs';
  if (id.startsWith('services/')) {
    const path = servicePath(id.slice(9));
    if (pages.some(page => page.path === path)) return path;
  }
}

export const origin = 'https://www.axentailabs.com';

export function sitemap() {
  const urls = [...pages.map(p => p.path), '/blogs'];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.map(path => '  <url><loc>' + origin + path + '</loc></url>').join('\n') + '\n</urlset>\n';
}
