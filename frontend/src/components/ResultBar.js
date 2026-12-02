export default function ResultBar({ name, votes, percent, winner, winnerLabel = 'Winner' }) {
  return (
    <li className="py-3.5">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="flex min-w-0 items-center gap-2 font-medium text-slate-800">
          <span className="truncate">{name}</span>
          {winner && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
              <svg viewBox="0 0 20 20" className="h-3 w-3" fill="currentColor" aria-hidden>
                <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
              </svg>
              {winnerLabel}
            </span>
          )}
        </span>
        <span className="shrink-0 tabular-nums text-slate-500">
          <span className="font-semibold text-slate-900">{votes.toLocaleString()}</span> votes
          <span className="ml-2 inline-block w-12 text-right font-semibold text-slate-700">{percent.toFixed(1)}%</span>
        </span>
      </div>
      <div
        className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
        role="meter"
        aria-label={`${name}: ${percent.toFixed(1)} percent`}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`bar-grow h-full rounded-full ${
            winner ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : 'bg-gradient-to-r from-indigo-400 to-indigo-300'
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </li>
  );
}
