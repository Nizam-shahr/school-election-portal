import Link from 'next/link';
import Layout from '@/components/Layout';
import ResultBar from '@/components/ResultBar';
import StatCard from '@/components/StatCard';
import { getAllElections, getElection } from '@/lib/elections';
import { formatDate } from '@/lib/format';

export default function ElectionResults({ election }) {
  const winners = election.positions.map((p) => ({ position: p.title, name: p.contestants.find((c) => c.winner)?.name }));

  return (
    <Layout title={election.title} hero>
      <Link href="/elections" className="text-sm font-semibold text-indigo-700 hover:text-indigo-800">← Past elections</Link>
      <p className="mt-5 text-xs font-medium uppercase tracking-wider text-slate-500">
        {formatDate(election.date)} · {election.organisation}
      </p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{election.title}</h1>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard accent label="Turnout" value={`${election.turnoutPercent}%`} hint={`${election.verifiedVoters} of ${election.registerSize} members`} />
        <StatCard label="Verified voters" value={election.verifiedVoters} />
        <StatCard label="Register size" value={election.registerSize} />
        <StatCard label="Valid votes" value={election.validVotes.toLocaleString()} />
      </div>

      {election.notes && (
        <aside className="mt-6 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm leading-relaxed text-amber-900">
          <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M9 12l2 2 4-4m5.6-4.6A12 12 0 0112 3a12 12 0 01-8.6 3.4A12 12 0 003 9c0 5.6 3.8 10.3 9 11.6 5.2-1.3 9-6 9-11.6 0-1-.1-2-.4-2.6z" />
          </svg>
          <p><strong className="font-semibold">Audit note.</strong> {election.notes}</p>
        </aside>
      )}

      <section className="mt-10" aria-labelledby="winners-heading">
        <h2 id="winners-heading" className="text-lg font-bold text-slate-900">Elected</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {winners.map((w) => (
            <li key={w.position} className="card p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">{w.position}</p>
              <p className="mt-1 font-semibold leading-snug text-slate-900">{w.name}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="breakdown-heading">
        <h2 id="breakdown-heading" className="text-lg font-bold text-slate-900">Results by position</h2>
        <div className="mt-3 grid gap-5 md:grid-cols-2">
          {election.positions.map((p) => {
            const total = p.contestants.reduce((n, c) => n + c.votes, 0);
            return (
              <section key={p.title} className="card p-6">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-bold text-slate-900">{p.title}</h3>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">{total} valid votes</span>
                </div>
                <ul className="mt-1 divide-y divide-slate-100">
                  {p.contestants.map((c) => (
                    <ResultBar key={c.name} name={c.name} votes={c.votes} percent={c.percent} winner={c.winner} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </section>
    </Layout>
  );
}

export function getStaticPaths() {
  return { paths: getAllElections().map((e) => ({ params: { id: e.id } })), fallback: false };
}

export function getStaticProps({ params }) {
  return { props: { election: getElection(params.id) } };
}
