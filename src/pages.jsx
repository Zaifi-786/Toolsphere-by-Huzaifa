import { useId, useState } from 'react';
import { CATEGORIES, COMPONENTS, POPULAR, TOOLS, bySlug, catBySlug } from './tools/index.jsx';
import { SITE } from './config.jsx';
import { Link, cx } from './ui.jsx';
import toolsArtwork from './asset/bbc2f323-fb0c-4387-92f5-8e9b347019d9.png';

const wrap = 'mx-auto max-w-6xl px-4 sm:px-6';

function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-ink3">
      <ol className="flex flex-wrap items-center gap-x-2">
        {items.map(([to, label], i) => (
          <li key={label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {to ? <Link to={to} className="underline-offset-4 hover:text-ink hover:underline">{label}</Link> : <span aria-current="page" className="text-ink2">{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function FavButton({ name }) {
  return (
    <button type="button" aria-label={`Save ${name} preview`} disabled title="Saving is disabled in this preview."
      className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-surface px-3.5 text-sm font-medium text-ink2">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.3l1.1-6.2L3 9.7l6.2-.9z" /></svg>
      Save
    </button>
  );
}

function ToolRow({ t, showCat }) {
  return (
    <li>
      <Link to={`/tools/${t.slug}`} className="group flex items-baseline justify-between gap-4 border-b border-line py-3.5 hover:bg-sunken/60 sm:px-2 -mx-2 px-2 rounded-sm">
        <span className="min-w-0">
          <span className="block font-medium group-hover:text-accent">{t.name}</span>
        </span>
        {showCat && <span className="hidden shrink-0 text-xs text-ink3 sm:block">{catBySlug[t.category].name}</span>}
      </Link>
    </li>
  );
}

function SearchBox({ big }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const results = query.trim()
    ? TOOLS.filter(tool => `${tool.name} ${tool.description} ${tool.keywords}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())).slice(0, 6)
    : [];
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">Search tools</label>
      <div className={cx('flex items-center gap-3 rounded-lg border border-line bg-surface px-4 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25', big ? 'h-14' : 'h-12')}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0 text-ink3" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <input id={id} type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tools" autoComplete="off" spellCheck={false}
          className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink3" />
        <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-xs text-ink3 sm:block" aria-hidden="true">/</kbd>
      </div>
      {query.trim() && <ul className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-md border border-line bg-surface p-2 shadow-lg">
        {results.length
          ? results.map(tool => <li key={tool.slug}><Link to={`/tools/${tool.slug}`} className="block rounded px-3 py-2 text-sm hover:bg-sunken">{tool.name}</Link></li>)
          : <li className="px-3 py-2 text-sm text-ink3">No matching tools.</li>}
      </ul>}
    </div>
  );
}

const HOME_FAQ = [
  ['Are my files and text uploaded?', 'Text and images are processed in your browser. Currency tools request exchange rates from the configured Frankfurter API; the amount you convert is not sent.'],
  ['Do I need an account?', 'No. There is no sign-in or account.'],
  ['Can I use the tools?', 'Yes. Calculations, text utilities, generators, and image operations run in your browser.'],
  ['Are the currency rates live?', 'The currency tools show the available reference-rate date. Rates are not guaranteed to be real-time.'],
  ['Are these tools professional advice?', 'No. Financial, health, tax, and other results are general-purpose calculations, not professional advice.'],
];

export function Home() {
  return (
    <>
      <section className="home-hero border-b border-line">
        <div className={cx(wrap, 'grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_.9fr] lg:gap-12 lg:py-20')}>
          <div>
            <p className="rise hero-eyebrow"><span className="hero-eyebrow-dot" aria-hidden="true" />30 useful tools, all in one place</p>
            <h1 className="rise rise-2 mt-5 max-w-2xl text-[clamp(2rem,9vw,2.65rem)] font-bold leading-[1.04] tracking-[-0.045em] sm:text-6xl">
              Everyday tasks,<br /><span className="hero-heading-accent">made simpler.</span>
            </h1>
            <p className="rise rise-2 mt-5 max-w-xl text-lg leading-relaxed text-ink2">
              Calculators, text and developer utilities, image tools, generators, and date and currency tools — free to use in your browser.
            </p>
            <div className="rise rise-3 mt-7 max-w-2xl"><SearchBox big /></div>
            <div className="rise rise-3 mt-5 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm font-medium text-ink3">Popular:</span>
              {POPULAR.slice(0, 5).map(s => <Link key={s} to={`/tools/${s}`} className="popular-pill inline-flex min-h-9 items-center rounded-full border border-line bg-surface px-3.5 text-sm text-ink2">{bySlug[s].name}</Link>)}
            </div>
            <div className="hero-benefits mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-ink3">
              <span><span aria-hidden="true">✓</span> No sign-up</span>
              <span><span aria-hidden="true">✓</span> Browser-based</span>
              <span><span aria-hidden="true">✓</span> Free to use</span>
            </div>
          </div>
          <div className="hero-art-wrap rise rise-3">
            <div className="hero-art-frame">
              <img src={toolsArtwork} alt="Illustration of browser tools including calculators, image editing, text and date utilities" className="hero-art-image" />
            </div>
            <div className="hero-art-caption">
              <span className="hero-art-caption-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /><path d="M8 7h8M8 11h6" /></svg>
              </span>
              <span><strong>One simple toolkit</strong><small>30 handy tools, ready when you are</small></span>
            </div>
          </div>
        </div>
      </section>

      <section className={cx(wrap, 'pt-16')} aria-labelledby="cats-h">
        <h2 id="cats-h" className="text-2xl font-semibold tracking-tight">Browse by what you need to do</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c, i) => {
            const ts = TOOLS.filter(t => t.category === c.slug);
            return (
              <article key={c.slug} className="category-card card-hover flex flex-col rounded-2xl border border-line bg-surface p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className={`category-icon category-icon-${i % 6}`} aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <span className="category-count">{ts.length} tools</span>
                </div>
                <h3 className="text-lg font-semibold tracking-tight"><Link to={`/tools/${c.slug}`} className="category-title">{c.name}</Link></h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink2">{c.blurb}</p>
                <ul className="mt-4 flex-1 divide-y divide-line border-t border-line text-sm">
                  {ts.map(t => <li key={t.slug}><Link to={`/tools/${t.slug}`} className="category-tool-link flex min-h-10 items-center justify-between gap-3">{t.name}<span aria-hidden="true">↗</span></Link></li>)}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      <section className={cx(wrap, 'pt-20')} aria-labelledby="how-h">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="how-h" className="text-2xl font-semibold tracking-tight">How it works</h2>
            <p className="mt-3 max-w-sm leading-relaxed text-ink2">Most tools process data on your device. Currency tools retrieve public exchange rates from Frankfurter.</p>
          </div>
          <ol className="space-y-6">
            {[['Pick a tool', 'Browse a category or open a tool page. Each has its own address.'], ['Enter your values', 'Each tool explains its options and updates the result or output.'], ['Keep control of your data', 'Calculations, text, image, and generator work happens locally in your browser.']].map(([h, p], i) => (
              <li key={h} className="flex gap-4"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-accentsoft text-sm font-semibold text-accent num">{i + 1}</span><div><h3 className="font-semibold">{h}</h3><p className="mt-1 leading-relaxed text-ink2">{p}</p></div></li>
            ))}
          </ol>
        </div>
      </section>

      <section className={cx(wrap, 'pt-20')} aria-labelledby="priv-h">
        <div className="rounded-lg bg-ink px-6 py-10 text-bg sm:px-10 sm:py-12" style={{ background: 'var(--ink)', color: 'var(--bg)' }}>
          <h2 id="priv-h" className="max-w-xl text-2xl font-semibold tracking-tight">Your files stay on your device</h2>
          <p className="mt-3 max-w-2xl leading-relaxed opacity-80">Text and images are processed locally. Currency codes and optional dates are sent to Frankfurter for rate lookups; conversion amounts stay in your browser.</p>
          <Link to="/privacy-policy" className="mt-5 inline-flex min-h-11 items-center rounded-md border border-current/40 px-4 text-sm font-medium hover:bg-white/10">Read the privacy policy</Link>
        </div>
      </section>

      <section className={cx(wrap, 'pt-20')} aria-labelledby="faq-h">
        <h2 id="faq-h" className="text-2xl font-semibold tracking-tight">Common questions</h2>
        <div className="mt-6 max-w-3xl divide-y divide-line border-y border-line">
          {HOME_FAQ.map(([q, a]) => <Details key={q} q={q}>{a}</Details>)}
        </div>
      </section>
    </>
  );
}

function Details({ q, children }) {
  return (
    <details className="group py-1">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
        {q}<span aria-hidden="true" className="text-ink3 transition-transform group-open:rotate-45 text-xl leading-none">+</span>
      </summary>
      <p className="pb-4 pr-8 leading-relaxed text-ink2">{children}</p>
    </details>
  );
}

function PageHead({ crumbs, title, children }) {
  return (
    <div className="border-b border-line">
      <div className={cx(wrap, 'py-8 sm:py-12')}>
        <Breadcrumbs items={crumbs} />
        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">{title}</h1>
        {children}
      </div>
    </div>
  );
}

export function Directory() {
  const id = useId();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const tools = TOOLS.filter(tool => {
    const matchesQuery = `${tool.name} ${tool.description} ${tool.keywords}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
    const matchesCategory = category === 'All' || catBySlug[tool.category].name === category;
    return matchesQuery && matchesCategory;
  });
  return (
    <>
      <PageHead crumbs={[['/', 'Home'], [null, 'All tools']]} title="All tools">
        <p className="mt-3 max-w-xl text-ink2">30 functional tools in six groups.</p>
      </PageHead>
      <div className={cx(wrap, 'pt-8')}>
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <label htmlFor={id} className="mb-1.5 block text-sm font-medium">Search tools</label>
            <input id={id} type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Type a name or task" className="h-12 w-full rounded-md border border-line bg-surface px-3.5 text-base placeholder:text-ink3 focus:border-accent" />
          </div>
          <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
            {['All', ...CATEGORIES.map(c => c.name)].map(label => (
              <button key={label} type="button" aria-pressed={category === label} onClick={() => setCategory(label)}
                className={cx('min-h-11 rounded-full border px-3.5 text-sm', category === label ? 'border-accent bg-accent text-accentink' : 'border-line bg-surface text-ink2')}>{label}</button>
            ))}
          </div>
        </div>
        <p className="mt-6 text-sm text-ink3">{tools.length} {tools.length === 1 ? 'tool' : 'tools'}</p>
        <ul className="mt-1">{tools.map(t => <ToolRow key={t.slug} t={t} showCat />)}</ul>
      </div>
    </>
  );
}

export function CategoryPage({ cat }) {
  const ts = TOOLS.filter(t => t.category === cat.slug);
  return (
    <>
      <PageHead crumbs={[['/', 'Home'], ['/tools', 'Tools'], [null, cat.name]]} title={cat.name}>
        <p className="mt-3 max-w-xl text-ink2">{cat.blurb}</p>
      </PageHead>
      <div className={cx(wrap, 'pt-6')}>
        <ul>{ts.map(t => <ToolRow key={t.slug} t={t} />)}</ul>
        <h2 className="mt-14 text-lg font-semibold">Other groups</h2>
        <ul className="mt-3 flex flex-wrap gap-2">{CATEGORIES.filter(c => c.slug !== cat.slug).map(c => <li key={c.slug}><Link to={`/tools/${c.slug}`} className="inline-flex min-h-10 items-center rounded-full border border-line bg-surface px-3.5 text-sm text-ink2 hover:text-ink">{c.name}</Link></li>)}</ul>
      </div>
    </>
  );
}

export function Blog() {
  return (
    <>
      <PageHead crumbs={[['/', 'Home'], [null, 'Blog']]} title="Blog">
        <p className="mt-3 max-w-xl text-ink2">Articles and updates from Converter by Huzaifa.</p>
      </PageHead>
      <div className={cx(wrap, 'py-10')}>
        <section className="card-hover rounded-lg border border-line bg-surface p-6">
          <h2 className="text-lg font-semibold">Posts coming soon</h2>
          <p className="mt-2 text-sm text-ink2">New articles and updates will appear here.</p>
        </section>
      </div>
    </>
  );
}

function AdSlot() {
  // Reserved, labelled space. Renders nothing until adsEnabled is true in config.jsx
  // and approved ad code is added here. Keep it away from copy/download buttons.
  if (!SITE.adsEnabled) return null;
  return <aside aria-label="Advertisement" className="my-10 grid min-h-[250px] place-items-center rounded-md border border-dashed border-line text-xs text-ink3">Advertisement</aside>;
}

export function ToolPage({ tool }) {
  const cat = catBySlug[tool.category];
  const Tool = COMPONENTS[tool.slug];
  const related = TOOLS.filter(t => t.category === tool.category && t.slug !== tool.slug).slice(0, 4);
  const currencyTool = tool.slug === 'currency-converter' || tool.slug === 'exchange-rates';
  const imageTool = tool.category === 'image-tools';
  return (
    <>
      <div className="border-b border-line">
        <div className={cx(wrap, 'py-7 sm:py-10')}>
          <Breadcrumbs items={[['/', 'Home'], ['/tools', 'Tools'], [`/tools/${cat.slug}`, cat.name], [null, tool.name]]} />
          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="text-[clamp(1.75rem,7vw,2.25rem)] font-semibold tracking-[-0.025em] sm:text-4xl">{tool.name}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link to="/tools" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-3.5 text-sm font-medium text-ink2 shadow-sm transition-colors hover:border-accent/40 hover:bg-sunken hover:text-ink">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /><path d="M9 12h11" /></svg>
                Back to tools
              </Link>
              <FavButton name={tool.name} />
            </div>
          </div>
        </div>
      </div>
      <div className={cx(wrap, 'pt-8')}>
        <Tool />
        <AdSlot />
        <div className="mt-14 grid gap-12 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-10">
            <section aria-labelledby="use-h">
              <h2 id="use-h" className="text-xl font-semibold tracking-tight">How to use this tool</h2>
              <ol className="mt-4 space-y-3">
                {tool.steps.map((text, i) => <li key={text} className="flex gap-3"><span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accentsoft text-xs font-semibold text-accent num">{i + 1}</span><span className="leading-relaxed text-ink2">{text}</span></li>)}
              </ol>
            </section>
            <section aria-labelledby="faq-h">
              <h2 id="faq-h" className="text-xl font-semibold tracking-tight">Common questions</h2>
              <div className="mt-3 divide-y divide-line border-y border-line">
                {tool.faqs.map(([question, answer]) => <Details key={question} q={question}>{answer}</Details>)}
                <Details q="What happens to my input?">{currencyTool
                  ? 'The amount is converted in your browser. Currency codes and the optional rate date are sent to the configured Frankfurter API to retrieve rates.'
                  : imageTool
                    ? 'Selected images are read and processed locally in your browser. They are not uploaded.'
                    : 'Inputs are processed locally in your browser and are not submitted to a ToolSphere server.'}</Details>
              </div>
            </section>
          </div>
          <aside aria-labelledby="rel-h">
            <h2 id="rel-h" className="text-xl font-semibold tracking-tight">Related tools</h2>
            <ul className="mt-2">{related.map(t => <li key={t.slug}><Link to={`/tools/${t.slug}`} className="block border-b border-line py-3 hover:text-accent"><span className="font-medium">{t.name}</span></Link></li>)}</ul>
            <p className="mt-4 text-sm text-ink3">Most processing stays in your browser. See the <Link to="/privacy-policy" className="underline underline-offset-4">privacy policy</Link>.</p>
          </aside>
        </div>
      </div>
    </>
  );
}

function ListPage({ title, crumb, slugs, empty, action }) {
  const ts = slugs.map(s => bySlug[s]).filter(Boolean);
  return (
    <>
      <PageHead crumbs={[['/', 'Home'], [null, crumb]]} title={title}>{action}</PageHead>
      <div className={cx(wrap, 'pt-6')}>
        {ts.length ? <ul>{ts.map(t => <ToolRow key={t.slug} t={t} showCat />)}</ul> : (
          <div className="rounded-lg border border-dashed border-line p-8 text-center">
            <p className="font-medium">{empty[0]}</p><p className="mt-1 text-sm text-ink2">{empty[1]}</p>
            <Link to="/tools" className="mt-4 inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-medium text-accentink">Browse all tools</Link>
          </div>
        )}
      </div>
    </>
  );
}
export function Favorites() {
  return <ListPage title="Favorites" crumb="Favorites" slugs={[]} empty={['No favorites in this preview.', 'Saving tools is disabled in this design-only version.']} />;
}
export function Recent() {
  return <ListPage title="Recently used" crumb="Recently used" slugs={[]} empty={['No recent tools in this preview.', 'Recent tools are not stored in this design-only version.']} />;
}

export function NotFound() {
  return (
    <div className={cx(wrap, 'py-16 sm:py-24')}>
      <p className="text-sm text-ink3">Error 404</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-[-0.03em]">That page is not here</h1>
      <p className="mt-3 max-w-lg text-ink2">The address may be mistyped or the tool may have moved. Search for what you need, or try one of these.</p>
      <div className="mt-6 max-w-xl"><SearchBox /></div>
      <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">{POPULAR.slice(0, 6).map(s => <ToolRow key={s} t={bySlug[s]} />)}</ul>
    </div>
  );
}
