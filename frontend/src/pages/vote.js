import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import { api, session } from '@/lib/api';

function initials(name) {
  const words = name.trim().split(/\s+/);
  const first = words[0]?.[0] || '';
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}

export default function Vote() {
  const router = useRouter();
  const [ballot, setBallot] = useState(null);
  const [selected, setSelected] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    const token = session.get('voterToken');
    if (!token) {
      router.replace('/');
      return;
    }
    try {
      const data = await api('/api/ballot', { token });
      if (data.positions.every((p) => p.voted)) {
        router.replace('/success');
        return;
      }
      setBallot(data);
    } catch (err) {
      if (err.status === 401) {
        session.clear('voterToken');
        router.replace('/');
      } else {
        setError(err.message);
      }
    }
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  if (!ballot) {
    return (
      <Layout title="Vote">
        <p className="text-slate-500">{error || 'Loading your ballot…'}</p>
      </Layout>
    );
  }

  const position = ballot.positions.find((p) => !p.voted);
  const step = ballot.positions.indexOf(position) + 1;

  async function submit() {
    if (!selected) {
      setError('Please choose a candidate.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api('/api/vote', {
        method: 'POST',
        token: session.get('voterToken'),
        body: { positionId: position.id, candidateId: selected },
      });
      setSelected('');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout title="Vote" hero>
      <div className="max-w-2xl mx-auto">
        <p className="text-sm text-slate-500">Signed in as {ballot.name}</p>
        <div className="mt-2 flex items-center gap-2" aria-label={`Position ${step} of ${ballot.positions.length}`}>
          {ballot.positions.map((p) => (
            <span
              key={p.id}
              className={`h-2 flex-1 rounded-full ${p.voted ? 'bg-emerald-500' : p.id === position.id ? 'bg-indigo-600' : 'bg-slate-200'}`}
            />
          ))}
        </div>
        <h1 className="mt-8 text-3xl font-extrabold tracking-tight text-slate-900">{position.title}</h1>
        <p className="text-slate-600 text-sm">Position {step} of {ballot.positions.length}. Choose one candidate.</p>

        <fieldset className="mt-6 grid gap-3 sm:grid-cols-2">
          <legend className="sr-only">Candidates for {position.title}</legend>
          {position.candidates.map((c) => (
            <label
              key={c.id}
              className={`flex cursor-pointer items-center gap-4 rounded-2xl border bg-white p-4 shadow-sm transition ${
                selected === c.id ? 'border-indigo-500 ring-4 ring-indigo-500/15' : 'border-slate-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              <input
                type="radio"
                name="candidate"
                value={c.id}
                checked={selected === c.id}
                onChange={() => setSelected(c.id)}
                className="sr-only"
              />
              <span className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-bold ${selected === c.id ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-700'}`}>
                {initials(c.name)}
              </span>
              <span className="flex-1 font-semibold text-slate-800">{c.name}</span>
              <span aria-hidden className={`h-5 w-5 rounded-full border-2 ${selected === c.id ? 'border-indigo-600 bg-indigo-600 ring-2 ring-inset ring-white' : 'border-slate-300'}`} />
            </label>
          ))}
        </fieldset>

        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-inset ring-red-200">{error}</p>}

        <button
          onClick={submit}
          disabled={submitting}
          className="btn-primary mt-8 w-full py-3"
        >
          {submitting ? 'Recording vote…' : `Cast vote for ${position.title}`}
        </button>
      </div>
    </Layout>
  );
}
