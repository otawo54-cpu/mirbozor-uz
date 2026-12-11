import { BUILD_ITEMS, BUILD_ITEM_BY_ID } from '@mirbozor/game-core';
import { Icon } from '@/components/ui/Icon';
import { useBuild } from '@/store/build';
import { useProfile } from '@/store/profile';

/** Qurilish rejimidagi pastki panel. Klaviatura orqali ham boshqariladi. */
export function BuildBar() {
  const mode = useBuild((state) => state.mode);
  const selected = useBuild((state) => state.selected);
  const select = useBuild((state) => state.select);
  const rotation = useBuild((state) => state.rotation);
  const setMode = useBuild((state) => state.setMode);
  const coins = useProfile((state) => state.coins);
  const item = BUILD_ITEM_BY_ID[selected];

  if (!mode) return null;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-16 z-20 flex justify-center px-3 sm:bottom-20">
      <div className="game-surface pointer-events-auto w-full max-w-3xl p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-teal-500/20 text-teal-200">
              <Icon name="box" size={14} />
            </span>
            <div>
              <p className="text-xs font-semibold text-slate-100">Qurilish rejimi</p>
              <p className="text-[10px] text-slate-500">{item.name} · {item.hint}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-2 py-1 text-[11px] tabular-nums text-gold-200">
              <Icon name="coins" size={12} />
              {coins.toLocaleString('uz-UZ')}
            </span>
            <span className="rounded-lg bg-white/[0.05] px-2 py-1 text-[10px] tabular-nums text-slate-400">
              {Math.round((rotation * 180) / Math.PI)}°
            </span>
            <button
              type="button"
              onClick={() => setMode(false)} data-ui-sound="back"
              className="game-control grid h-7 w-7 place-items-center"
              aria-label="Qurilishni yopish"
            >
              <Icon name="close" size={14} />
            </button>
          </div>
        </div>

        <div className="mt-2.5 grid grid-cols-5 gap-1.5">
          {BUILD_ITEMS.map((entry, index) => {
            const active = entry.id === selected;
            const affordable = coins >= entry.cost;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => select(entry.id)}
                aria-pressed={active}
                className={`game-control rounded-lg border px-1.5 py-2 text-center transition ${
                  active
                    ? 'border-teal-400/60 bg-teal-500/15 text-teal-100'
                    : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20'
                }`}
              >
                <span className="mx-auto mb-1 grid h-4 w-4 place-items-center rounded bg-black/30 text-[9px] font-bold text-slate-400">
                  {index + 1}
                </span>
                <span className="block truncate text-[10px] font-semibold">{entry.name}</span>
                <span
                  className={`mt-0.5 block text-[9px] tabular-nums ${affordable ? 'text-gold-300/80' : 'text-rose-400/80'}`}
                >
                  {entry.cost} coin
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-2 text-center text-[10px] text-slate-500">
          <span className="font-semibold text-slate-300">R</span> burish ·{' '}
          <span className="font-semibold text-slate-300">F</span> qurish ·{' '}
          <span className="font-semibold text-slate-300">X</span> olib tashlash ·{' '}
          <span className="font-semibold text-slate-300">1–5</span> tanlash ·{' '}
          <span className="font-semibold text-slate-300">B</span> chiqish
        </p>
      </div>
    </div>
  );
}
