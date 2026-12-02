export default function StatCard({ label, value, hint, accent = false }) {
  return (
    <div className={`card p-5 ${accent ? 'bg-gradient-to-br from-indigo-600 to-violet-600 border-transparent text-white' : ''}`}>
      <p className={`text-xs font-semibold uppercase tracking-wider ${accent ? 'text-indigo-100' : 'text-slate-500'}`}>{label}</p>
      <p className={`mt-2 text-3xl font-bold tabular-nums tracking-tight ${accent ? 'text-white' : 'text-slate-900'}`}>{value}</p>
      {hint && <p className={`mt-1 text-xs ${accent ? 'text-indigo-100' : 'text-slate-500'}`}>{hint}</p>}
    </div>
  );
}
