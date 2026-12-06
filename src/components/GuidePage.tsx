import type { Guide } from '../search/content';

export function GuidePage({ guide }: { guide: Guide }) {
  return (
    <main className="relative z-10 mx-auto w-full max-w-3xl px-6 pt-28 pb-16">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-[#246B32]">
        <a href="/">Home</a> / <span aria-current="page">{guide.heading}</span>
      </nav>
      <article className="space-y-7">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">{guide.heading}</h1>
        <p className="text-lg leading-relaxed">{guide.description}</p>
        {guide.kind === 'Article' && <p>By <a className="underline" href="/about">AxentAI Labs</a></p>}
        {guide.sections.map(([heading, text]) => <section key={heading}>
          <h2 className="text-2xl font-bold mb-2">{heading}</h2>
          <p className="leading-relaxed text-[#444B44]">{text}</p>
        </section>)}
        <section className="rounded-2xl bg-[#EAF7EA] p-5">
          <h2 className="font-bold">{guide.faq[0]}</h2><p className="mt-2">{guide.faq[1]}</p>
        </section>
        <ul className="space-y-2 text-[#246B32]">
          {guide.links.map(([label, href]) => <li key={href}><a className="underline" href={href}>{label}</a></li>)}
        </ul>
        {guide.path !== '/contact' && <a className="inline-block rounded-full bg-[#246B32] px-5 py-3 text-white font-semibold" href="/contact">Discuss your project</a>}
      </article>
    </main>
  );
}
