import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';

const NAV = [
  { href: '/', label: 'Vote' },
  { href: '/results', label: 'Live results' },
  { href: '/elections', label: 'Past elections' },
  { href: '/admin', label: 'Admin' },
];

function isActive(pathname, href) {
  if (href === '/') return pathname === '/' || pathname === '/vote' || pathname === '/success';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Logo() {
  return (
    <span aria-hidden className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/30">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  );
}

export default function Layout({ title, children, hero = false }) {
  const { pathname } = useRouter();
  const pageTitle = title ? `${title} · School Election Portal` : 'School Election Portal';
  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Register-checked student elections with privacy-preserving published results." />
      </Head>
      <div className={`min-h-screen flex flex-col ${hero ? 'hero-glow' : ''}`}>
        <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/75 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight text-slate-900">
              <Logo />
              <span className="text-lg">School Election Portal</span>
            </Link>
            <nav aria-label="Main" className="flex items-center gap-1 rounded-xl bg-slate-100/80 p-1 text-sm">
              {NAV.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`rounded-lg px-3 py-1.5 font-medium transition ${
                      active ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">{children}</main>

        <footer className="border-t border-slate-200 bg-white/60">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
              </svg>
              Only aggregate results are ever published. Demo data in this project is fake.
            </p>
            <p>School Election Portal · v1.1</p>
          </div>
        </footer>
      </div>
    </>
  );
}
