import { useEffect } from 'react';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { session } from '@/lib/api';

export default function Success() {
  useEffect(() => {
    session.clear('voterToken');
  }, []);

  return (
    <Layout title="Thank you" hero>
      <div className="card mx-auto max-w-md p-10 text-center">
        <p className="text-4xl" aria-hidden>🗳️</p>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Thank you for voting</h1>
        <p className="mt-2 text-slate-600">Your votes have been recorded. You have been signed out.</p>
        <Link href="/results" className="btn-primary mt-6">
          See live results
        </Link>
      </div>
    </Layout>
  );
}
