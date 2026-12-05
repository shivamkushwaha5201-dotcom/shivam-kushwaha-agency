import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { loadEnv } from 'vite';
import { pages, missingPage, sitemap, renderDocument } from '../node_modules/.cache/axentai-ssr/prerender.js';

const template = await readFile('dist/index.html', 'utf8');
const env = { ...loadEnv('production', process.cwd(), ''), ...process.env };
for (const page of [...pages, missingPage]) {
  const file = page.path === '/' ? 'dist/index.html' : 'dist' + page.path + '.html';
  const { head, body } = renderDocument(page, env);
  await mkdir(dirname(file), { recursive: true });
  const html = template.replace('<!--page-head-->', () => head)
    .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>');
  await writeFile(file, html);
}
await writeFile('dist/sitemap.xml', sitemap());
console.log('Generated ' + pages.length + ' public documents, 404.html and sitemap.xml.');
