import Link from 'next/link';
import Layout from '@/components/Layout';

export default function NotFound() {
  return (
    <Layout title="Not found">
      <h1 className="text-2xl font-bold text-slate-900">Page not found</h1>
      <Link href="/" className="mt-4 inline-block text-indigo-700 hover:underline">Back to the home page</Link>
    </Layout>
  );
}
