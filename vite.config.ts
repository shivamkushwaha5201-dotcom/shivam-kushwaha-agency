import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(({ isSsrBuild }) => {
  return {
    publicDir: isSsrBuild ? false : 'public',
    plugins: [
      react(), tailwindcss(),
      {
        name: 'development-page-head',
        apply: 'serve',
        async transformIndexHtml(html, context) {
          if (!context.server) return html;
          const { pages, missingPage, renderDocument } = await context.server.ssrLoadModule('/src/search/prerender.tsx');
          const page = pages.find((p: { path: string }) => p.path === context.path) ?? missingPage;
          const { head } = renderDocument(page, process.env);
          return html.replace('<!--page-head-->', () => head);
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
