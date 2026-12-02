import Link from 'next/link';
import Layout from '@/components/Layout';
import { getAllElections, summarise } from '@/lib/elections';
import { formatDate } from '@/lib/format';

export default function Elections({ elections }) {
  return (
    <Layout title="Past elections" hero>
      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Archive</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">Past elections</h1>
      <p className="mt-2 max-w-2xl text-slate-600">Certified aggregate results. No voter-level data is ever published.</p>

      <ul className="mt-8 grid gap-5 md:grid-cols-2">
        {elections.map((e) => (
          <li key={e.id}>
            <Link href={`/elections/${e.id}`} className="card group block p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{formatDate(e.date)}</p>
              <h2 className="mt-1 text-lg font-bold text-slate-900 group-hover:text-indigo-700">{e.title}</h2>
              <p className="text-sm text-slate-500">{e.organisation}</p>

              <div className="mt-5">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-slate-600">Turnout</span>
                  <span className="font-bold tabular-nums text-slate-900">{e.turnoutPercent}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="bar-grow h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" style={{ width: `${e.turnoutPercent}%` }} />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between text-sm text-slate-600">
                <span>
                  <strong className="text-slate-900">{e.positions}</strong> positions ·{' '}
                  <strong className="text-slate-900">{e.contestants}</strong> contestants
                </span>
                <span className="font-semibold text-indigo-700">View results →</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Layout>
  );
}

export function getStaticProps() {
  return { props: { elections: getAllElections().map(summarise) } };
}
