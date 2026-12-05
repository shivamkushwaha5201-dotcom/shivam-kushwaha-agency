import { createRoot, hydrateRoot } from 'react-dom/client';
import { ThemeProvider } from './hooks/useTheme';
import { legacyPath, resolvePage } from './search/pages';
import './index.css';

async function start() {
  const page = resolvePage(window.location.pathname);
  const legacy = page.path === '/' && legacyPath(window.location.hash);
  if (legacy) {
    window.location.replace(legacy + window.location.search);
    return;
  }
  if (page.path === '/') {
    window.addEventListener('hashchange', () => {
      const dest = legacyPath(window.location.hash);
      if (dest) window.location.replace(dest + window.location.search);
    });
  }
  const view = page.path === '/portfolio'
    ? await import('./portfolio/PortfolioApp').then(({ PortfolioApp }) => <PortfolioApp />)
    : await import('./App').then(({ default: App }) => <App page={page} />);
  const root = document.getElementById('root')!;
  const app = <ThemeProvider>{view}</ThemeProvider>;
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
  // Enable optional analytics after the site's consent manager grants analytics storage.
  const id = import.meta.env.VITE_GA4_MEASUREMENT_ID;
  if (/^G-[A-Z0-9]+$/.test(id || '') && location.hostname === 'www.axentailabs.com') {
    const enable = () => {
      if (document.getElementById('ga4-loader')) return;
      const script = document.createElement('script');
      script.id = 'ga4-loader';
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      const queue = (window as Window & { dataLayer?: unknown[] }).dataLayer ??= [];
      function gtag(..._args: unknown[]) { queue.push(arguments); }
      gtag('js', new Date());
      gtag('config', id);
      document.head.appendChild(script);
    };
    window.addEventListener('axentai:analytics-consent', enable, { once: true });
    if (document.documentElement.dataset.analyticsConsent === 'granted') enable();
  }
}
void start();
