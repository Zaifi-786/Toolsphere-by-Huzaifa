import { Suspense, useEffect, useRef, useState } from 'react';
import { CATEGORIES, TOOLS, bySlug, catBySlug } from './tools/index.jsx';
import { Home, Directory, CategoryPage, ToolPage, Favorites, Recent, Blog, NotFound } from './pages.jsx';
import { LEGAL } from './legal.jsx';
import { Link, cx } from './ui.jsx';
import toolsphereMark from './asset/toolsphere-mark.svg';

const readRoute = () => {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path] = raw.split('?');
  return '/' + path.split('/').filter(Boolean).join('/');
};

function useRoute() {
  const [path, setPath] = useState(readRoute);
  useEffect(() => {
    const update = () => setPath(readRoute());
    addEventListener('hashchange', update);
    return () => removeEventListener('hashchange', update);
  }, []);
  return path;
}

function Logo() {
  return (
    <Link to="/" className="brand-lockup flex items-center gap-2.5" aria-label="ToolSphere home">
      <img src={toolsphereMark} alt="" className="brand-mark size-10 shrink-0 rounded-xl" />
      <span className="brand-copy flex flex-col leading-tight">
        <span className="whitespace-nowrap text-[15px] font-bold tracking-tight text-ink">ToolSphere</span>
        <span className="mt-0.5 text-[10px] font-medium tracking-[0.12em] text-ink3 uppercase">by Huzaifa</span>
      </span>
    </Link>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);
  return (
    <button type="button" aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`} aria-pressed={dark}
      onClick={() => setDark(value => !value)} title={`Switch to ${dark ? 'light' : 'dark'} mode`}
      className="theme-toggle grid size-10 place-items-center rounded-xl text-ink2 transition-colors hover:bg-sunken hover:text-ink">
      {dark
        ? <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
        : <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" /></svg>}
    </button>
  );
}

const NAV = [['/tools', 'All tools'], ['/favorites', 'Favorites'], ['/recently-used', 'Recent'], ['/blog', 'Blog'], ['/about', 'About']];

function Header({ path }) {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const on = e => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', on); return () => removeEventListener('keydown', on);
  }, [open]);
  return (
    <header className="site-header sticky top-0 z-30 border-b border-line backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map(([to, l]) => (
              <li key={to}><Link to={to} aria-current={path === to ? 'page' : undefined}
                className={cx('nav-link inline-flex min-h-10 items-center rounded-xl px-3.5 text-sm font-medium', path === to ? 'nav-link-active' : 'text-ink2')}>{l}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center">
          <ThemeToggle />
          <button type="button" className="grid size-10 place-items-center rounded-xl text-ink2 hover:bg-sunken md:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line bg-bg md:hidden">
          <ul className="mx-auto max-w-6xl px-4 py-2">
            {NAV.map(([to, l]) => <li key={to}><Link to={to} className="flex min-h-12 items-center border-b border-line/60 text-base font-medium last:border-0">{l}</Link></li>)}
            {CATEGORIES.map(c => <li key={c.slug}><Link to={`/tools/${c.slug}`} className="flex min-h-11 items-center text-sm text-ink2">{c.name}</Link></li>)}
          </ul>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  const col = 'space-y-1';
  const a = 'inline-flex min-h-9 items-center text-sm text-ink2 hover:text-ink hover:underline underline-offset-4';
  return (
    <footer className="site-footer mt-24 border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink2">30 practical browser-based tools. Most data stays on your device.</p>
        </div>
        <div><h2 className="text-sm font-semibold">Categories</h2><ul className={cx(col, 'mt-2')}>{CATEGORIES.map(c => <li key={c.slug}><Link className={a} to={`/tools/${c.slug}`}>{c.name}</Link></li>)}</ul></div>
        <div><h2 className="text-sm font-semibold">Your tools</h2><ul className={cx(col, 'mt-2')}>
          <li><Link className={a} to="/tools">All tools</Link></li><li><Link className={a} to="/favorites">Favorites</Link></li><li><Link className={a} to="/recently-used">Recently used</Link></li></ul></div>
        <div><h2 className="text-sm font-semibold">About</h2><ul className={cx(col, 'mt-2')}>
          {[['/about', 'About'], ['/contact', 'Contact'], ['/privacy-policy', 'Privacy policy'], ['/cookie-policy', 'Cookie policy'], ['/terms', 'Terms of use'], ['/disclaimer', 'Disclaimer'], ['/affiliate-disclosure', 'Affiliate disclosure']].map(([to, l]) => <li key={to}><Link className={a} to={to}>{l}</Link></li>)}</ul></div>
      </div>
      <div className="border-t border-line"><p className="mx-auto max-w-6xl px-4 py-5 text-xs text-ink3 sm:px-6">© {new Date().getFullYear()} ToolSphere. Most processing happens locally; currency rate lookups use Frankfurter.</p></div>
    </footer>
  );
}

function setMeta(title, desc) {
  document.title = title;
  let m = document.querySelector('meta[name="description"]');
  if (m) m.setAttribute('content', desc);
  const og = (p, v) => { const e = document.querySelector(`meta[property="${p}"]`); if (e) e.setAttribute('content', v); };
  og('og:title', title); og('og:description', desc);
}

function resolve(path) {
  const seg = path.split('/').filter(Boolean);
  if (path === '/') return { el: <Home />, title: 'ToolSphere – Free Online Tools', desc: `Use ${TOOLS.length} free browser-based calculators, text utilities, image tools, generators, and exchange-rate tools.` };
  if (path === '/tools') return { el: <Directory />, title: 'All Tools – ToolSphere', desc: `Browse all ${TOOLS.length} functional ToolSphere utilities.` };
  if (seg[0] === 'tools' && seg.length === 2) {
    const t = bySlug[seg[1]], c = catBySlug[seg[1]];
    if (t) return { el: <ToolPage tool={t} key={t.slug} />, title: `${t.title} – ToolSphere`, desc: t.description };
    if (c) return { el: <CategoryPage cat={c} />, title: `${c.name} – ToolSphere`, desc: c.blurb };
  }
  if (path === '/favorites') return { el: <Favorites />, title: 'Favorites – ToolSphere', desc: 'Favorite controls are visual only in this design preview.' };
  if (path === '/recently-used') return { el: <Recent />, title: 'Recently used – ToolSphere', desc: 'Recent tools are not stored in this design preview.' };
  if (path === '/blog') return { el: <Blog />, title: 'Blog – Converter by Huzaifa', desc: 'Articles and updates from Converter by Huzaifa.' };
  if (seg.length === 1 && LEGAL[seg[0]]) { const p = LEGAL[seg[0]]; return { el: <p.Page />, title: `${p.title} – ToolSphere`, desc: p.desc }; }
  return { el: <NotFound />, title: 'Page not found – ToolSphere', desc: 'This page does not exist. Search for a tool or browse the popular ones.' };
}

export default function App() {
  const path = useRoute();
  const main = useRef(null);
  const first = useRef(true);
  const page = resolve(path);
  useEffect(() => {
    setMeta(page.title, page.desc);
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [path]);
  return (
    <>
      <a href="#main" onClick={e => { e.preventDefault(); main.current?.focus(); main.current?.scrollIntoView(); }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2.5 focus:text-accentink">Skip to content</a>
      <Header path={path} />
      <main id="main" ref={main} tabIndex={-1} className="outline-none">
        <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-24 text-sm text-ink3 sm:px-6" role="status">Loading…</div>}>{page.el}</Suspense>
      </main>
      <Footer />
    </>
  );
}
