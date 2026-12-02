import ResultBar from '@/components/ResultBar';
import StatCard from '@/components/StatCard';

// Renders aggregate results returned by /api/results or /api/admin/overview.
export default function LiveResults({ data, participation }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Register size" value={data.registerSize} />
        <StatCard label="Voters" value={data.voters} />
        <StatCard accent label="Turnout" value={`${data.turnoutPercent}%`} />
        <StatCard label="Valid votes" value={data.validVotes} />
      </div>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {data.positions.map((p) => (
          <section key={p.id} className="card p-6">
            <div className="flex items-baseline justify-between">
              <h2 className="font-bold text-slate-900">{p.title}</h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {p.totalVotes} votes{participation ? ` · ${participation[p.id] || 0} voted` : ''}
              </span>
            </div>
            <ul className="divide-y divide-slate-100">
              {p.candidates.map((c) => (
                <ResultBar key={c.id} name={c.name} votes={c.votes} percent={c.percent} winner={c.leading} winnerLabel="Leading" />
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-4 text-xs text-slate-400">Updated {new Date(data.updatedAt).toLocaleTimeString()}</p>
    </>
  );
}
