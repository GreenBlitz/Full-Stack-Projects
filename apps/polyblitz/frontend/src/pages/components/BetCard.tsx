import type { Bet } from "@repo/polyblitz-types";

export function BetCard({
  title,
  description,
  optionOne,
  optionTwo,
  closesAt,
  isPending,
}: Bet) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 p-6 text-white shadow-xl shadow-black/30 transition duration-300 hover:-translate-y-1 hover:border-emerald-400/40 hover:shadow-emerald-950/30">
      {isPending && (
        <div className="relative">
          <div className="mb-5 flex items-start justify-between gap-4">
            <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              {title}
            </h2>
            <span className="shrink-0 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Pending
            </span>
          </div>

          <p className="mb-6 leading-relaxed text-zinc-400">{description}</p>

          <div className="grid gap-3 sm:grid-cols-2">
            {[optionOne, optionTwo].map((option, index) => (
              <div
                key={index}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors group-hover:border-emerald-400/20"
              >
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-emerald-400">
                  Option {index + 1}
                </p>
                <p className="font-medium text-zinc-100">{option.title}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-sm">
            <span className="text-zinc-500">Closes</span>
            <time className="text-right font-medium text-zinc-300">
              {new Date(closesAt).toLocaleString()}
            </time>
          </div>
        </div>
      )}
    </article>
  );
}
