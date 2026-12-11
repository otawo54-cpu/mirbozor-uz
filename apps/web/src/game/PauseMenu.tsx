import { useNavigate } from 'react-router-dom';
import { QUALITY_PRESETS, type Quality } from '@mirbozor/game-core';
import { Icon } from '@/components/ui/Icon';
import { LogoArtwork } from '@/components/ui/Logo';
import { useScene } from '@/store/scene';
import { useSettings } from '@/store/settings';
import { useProfile } from '@/store/profile';
import { useCart } from '@/store/cart';

interface PauseMenuProps {
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
}

export function PauseMenu({ onResume, onRestart, onExit }: PauseMenuProps) {
  const navigate = useNavigate();
  const district = useScene((state) => state.district);
  const level = useProfile((state) => state.level);
  const xp = useProfile((state) => state.xp);
  const coins = useProfile((state) => state.coins);
  const cartCount = useCart((state) => state.lines.length);
  const quality = useSettings((state) => state.quality);
  const setQuality = useSettings((state) => state.setQuality);

  return (
    <div className="game-shade absolute inset-0 z-30 grid place-items-center p-4">
      <div className="game-surface game-pause-panel p-5 sm:p-6">
        <div className="game-heading flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-teal-300">Tanaffus</p>
            <h2 className="game-title mt-1 font-display text-3xl">O'yin to'xtatildi</h2>
          </div>
          <LogoArtwork variant="icon" decorative />
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          {[
            { label: 'Daraja', value: level },
            { label: 'XP', value: xp },
            { label: 'Coin', value: coins },
          ].map((stat) => (
            <div key={stat.label} className="game-tile px-2 py-2.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">{stat.label}</p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums text-slate-100">{stat.value.toLocaleString('uz-UZ')}</p>
            </div>
          ))}
        </div>

        <p className="mt-3 text-center text-[11px] text-slate-500">
          Hudud: <span className="text-slate-300">{district}</span> · Savatda {cartCount} mahsulot
        </p>

        <div className="mt-5 space-y-2">
          <button type="button" onClick={onResume} data-ui-sound="back" className="game-primary btn-primary w-full justify-center py-3 text-sm">
            <Icon name="play" size={16} />
            Davom etish
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" data-ui-sound="route" onClick={() => navigate('/sozlamalar')} className="game-control btn-ghost justify-center py-2.5 text-xs">
              <Icon name="settings" size={14} />
              Sozlamalar
            </button>
            <button type="button" data-ui-sound="route" onClick={() => navigate('/xarita')} className="game-control btn-ghost justify-center py-2.5 text-xs">
              <Icon name="map" size={14} />
              Xarita
            </button>
            <button type="button" onClick={onRestart} className="game-control btn-ghost justify-center py-2.5 text-xs">
              <Icon name="info" size={14} />
              Qayta boshlash
            </button>
            <button type="button" onClick={onExit} data-ui-sound="back" data-ui-return="/" className="game-control btn-ghost justify-center py-2.5 text-xs">
              <Icon name="logout" size={14} />
              Menyuga
            </button>
          </div>
        </div>

        <div className="mt-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Grafika</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(Object.keys(QUALITY_PRESETS) as Quality[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setQuality(key)}
                aria-pressed={quality === key}
                className={`game-control rounded-lg border px-2 py-2 text-[11px] font-semibold transition ${
                  quality === key
                    ? 'border-teal-400/40 bg-teal-500/15 text-teal-100'
                    : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-slate-200'
                }`}
              >
                {QUALITY_PRESETS[key].label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-4 text-center text-[10px] text-slate-600">Davom etish uchun Esc yoki yuqoridagi tugma</p>
      </div>
    </div>
  );
}
