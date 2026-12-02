import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import { api, session } from '@/lib/api';
import { getAllElections, summarise } from '@/lib/elections';
import { formatDate } from '@/lib/format';

const FEATURES = [
  {
    title: 'Register-checked sign-in',
    body: 'Your matric number and school email must match the member register. The check runs on the server.',
    icon: 'M9 12l2 2 4-4M7.8 4.7a3.4 3.4 0 001.9-.8 3.4 3.4 0 014.6 0 3.4 3.4 0 001.9.8 3.4 3.4 0 013.1 3.1 3.4 3.4 0 00.8 1.9 3.4 3.4 0 010 4.6 3.4 3.4 0 00-.8 1.9 3.4 3.4 0 01-3.1 3.1 3.4 3.4 0 00-1.9.8 3.4 3.4 0 01-4.6 0 3.4 3.4 0 00-1.9-.8 3.4 3.4 0 01-3.1-3.1 3.4 3.4 0 00-.8-1.9 3.4 3.4 0 010-4.6 3.4 3.4 0 00.8-1.9 3.4 3.4 0 013.1-3.1z',
  },
  {
    title: 'One vote per position',
    body: 'The database itself rejects a second vote for the same position, so double voting cannot slip through.',
    icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
  },
  {
    title: 'Secret ballot',
    body: 'Who voted and what they chose are stored in separate tables. A ballot has no link back to a voter.',
    icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
  },
];

function Icon({ d }) {
  return (
    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-100">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={d} />
      </svg>
    </span>
  );
}

export default function Home({ latest }) {
  const router = useRouter();
  const [matric, setMatric] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api('/api/sign-in', { method: 'POST', body: { matric, email } });
      session.set('voterToken', res.token);
      router.push(res.completed ? '/success' : '/vote');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <Layout hero>
      <div className="grid items-start gap-10 lg:grid-cols-[1.15fr_1fr]">
        <section className="pt-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Voting is open on this demo
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Student elections that are{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">fair, simple and private</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
            Sign in with your matric number and school email. Only members on the register can vote, everyone gets
            one vote per position, and only aggregate results are ever published.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/elections" className="btn-secondary">Past elections →</Link>
            <Link href="/results" className="btn-secondary">Live results</Link>
          </div>
        </section>

        <section className="card p-6 sm:p-8" aria-labelledby="sign-in-heading">
          <h2 id="sign-in-heading" className="text-xl font-bold text-slate-900">Sign in to vote</h2>
          <p className="mt-1 text-sm text-slate-500">Your details are checked against the member register.</p>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Matric number</span>
              <input value={matric} onChange={(e) => setMatric(e.target.value)} placeholder="DEMO/020" autoComplete="off" required className="input" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">School email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student20@demo.school.example"
                autoComplete="email"
                required
                className="input"
              />
            </label>
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-inset ring-red-200">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Checking register…' : 'Sign in'}
            </button>
          </form>
          <div className="mt-6 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
            <strong className="text-slate-700">Demo accounts:</strong> matric <code>DEMO/001</code>–<code>DEMO/020</code> with the
            matching <code>studentNN@demo.school.example</code> email. All demo data is fake.
          </div>
        </section>
      </div>

      <section className="mt-16 grid gap-4 sm:grid-cols-3" aria-label="How it works">
        {FEATURES.map((f) => (
          <div key={f.title} className="card p-6">
            <Icon d={f.icon} />
            <h3 className="mt-4 font-semibold text-slate-900">{f.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{f.body}</p>
          </div>
        ))}
      </section>

      {latest && (
        <section className="mt-16">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Run on this system</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Latest election</h2>
            </div>
            <Link href="/elections" className="text-sm font-semibold text-indigo-700 hover:text-indigo-800">All past elections →</Link>
          </div>
          <Link href={`/elections/${latest.id}`} className="card mt-4 block p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{formatDate(latest.date)} · {latest.organisation}</p>
            <h3 className="mt-1 text-xl font-bold text-slate-900">{latest.title}</h3>
            <div className="mt-5 grid grid-cols-3 gap-4 text-center sm:max-w-lg">
              <div><p className="text-2xl font-bold text-slate-900">{latest.turnoutPercent}%</p><p className="text-xs text-slate-500">turnout</p></div>
              <div><p className="text-2xl font-bold text-slate-900">{latest.positions}</p><p className="text-xs text-slate-500">positions</p></div>
              <div><p className="text-2xl font-bold text-slate-900">{latest.contestants}</p><p className="text-xs text-slate-500">contestants</p></div>
            </div>
          </Link>
        </section>
      )}
    </Layout>
  );
}

export function getStaticProps() {
  const [latest] = getAllElections();
  return { props: { latest: latest ? summarise(latest) : null } };
}
