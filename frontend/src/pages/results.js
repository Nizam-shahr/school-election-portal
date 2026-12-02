import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import LiveResults from '@/components/LiveResults';
import { api } from '@/lib/api';

const REFRESH_MS = 10_000;

export default function Results() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await api('/api/results');
        if (!cancelled) {
          setData(res);
          setError('');
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      }
    }
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  return (
    <Layout title="Live results" hero>
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Live results</h1>
      <p className="text-sm text-slate-600 mb-6">Aggregate counts for the current election, refreshed every 10 seconds.</p>
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-inset ring-red-200">{error}</p>}
      {data ? <LiveResults data={data} /> : !error && <p className="text-slate-500">Loading…</p>}
    </Layout>
  );
}
