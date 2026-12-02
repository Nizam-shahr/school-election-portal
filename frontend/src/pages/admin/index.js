import { useCallback, useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import LiveResults from '@/components/LiveResults';
import { api, session } from '@/lib/api';

// The password is sent to the server and checked there against a bcrypt hash.
// Nothing about admin access is decided in the browser.
export default function Admin() {
  const [token, setToken] = useState(null);
  const [password, setPassword] = useState('');
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async (t) => {
    try {
      setOverview(await api('/api/admin/overview', { token: t }));
    } catch (err) {
      if (err.status === 401) {
        session.clear('adminToken');
        setToken(null);
      }
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    const saved = session.get('adminToken');
    if (saved) {
      setToken(saved);
      loadOverview(saved);
    }
  }, [loadOverview]);

  async function login(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await api('/api/admin/login', { method: 'POST', body: { password } });
      session.set('adminToken', res.token);
      setToken(res.token);
      setPassword('');
      loadOverview(res.token);
    } catch (err) {
      setError(err.message);
    }
  }

  function logout() {
    session.clear('adminToken');
    setToken(null);
    setOverview(null);
  }

  if (!token) {
    return (
      <Layout title="Admin" hero>
        <form onSubmit={login} className="card mx-auto max-w-sm space-y-4 p-6 sm:p-8">
          <h1 className="text-xl font-semibold text-slate-900">Admin sign-in</h1>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="input"
            />
          </label>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-inset ring-red-200">{error}</p>}
          <button type="submit" className="btn-primary w-full py-3">
            Sign in
          </button>
        </form>
      </Layout>
    );
  }

  return (
    <Layout title="Admin" hero>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Admin overview</h1>
          <p className="text-sm text-slate-600">Turnout and participation per position. Individual ballots are never shown.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => loadOverview(token)} className="btn-secondary px-3 py-1.5 text-sm">Refresh</button>
          <button onClick={logout} className="btn-primary px-3 py-1.5 text-sm">Sign out</button>
        </div>
      </div>
      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-inset ring-red-200">{error}</p>}
      {overview ? <LiveResults data={overview} participation={overview.participation} /> : <p className="text-slate-500">Loading…</p>}
    </Layout>
  );
}
