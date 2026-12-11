import { useNavigate } from 'react-router-dom';
import { STALL_BY_ID, QUALITY_PRESETS, type Quality } from '@mirbozor/game-core';
import { Icon } from '@/components/ui/Icon';
import { useScene } from '@/store/scene';
import { useSettings } from '@/store/settings';
import { useProfile } from '@/store/profile';
import { useCart } from '@/store/cart';
import { useNotifications } from '@/store/notifications';
import { xpProgress } from '@mirbozor/game-core';

export function Hud({ onPause }: { onPause: () => void }) {
  const navigate = useNavigate();
  const district = useScene((state) => state.district);
  const fps = useScene((state) => state.fps);
  const activeStallId = useScene((state) => state.activeStallId);
  const showControls = useSettings((state) => state.showControls);
  const showFps = useSettings((state) => state.showFps);
  const quality = useSettings((state) => state.quality);
  const setQuality = useSettings((state) => state.setQuality);
  const level = useProfile((state) => state.level);
  const xp = useProfile((state) => state.xp);
  const coins = useProfile((state) => state.coins);
  const cartCount = useCart((state) => state.lines.reduce((total, line) => total + line.quantity, 0));
  const unread = useNotifications((state) => state.items.filter((item) => !item.read).length);

  const stall = activeStallId ? STALL_BY_ID[activeStallId] : null;
  const progress = Math.round(xpProgress({ xp, level }) * 100);

  return (
    <div className="game-hud pointer-events-none absolute inset-0 z-10 select-none">
      {/* yuqori panel */}
      <div className="game-hud-top absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 sm:p-4">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            data-ui-sound="back" data-ui-return="/" onClick={() => navigate('/')}
            className="game-control glass-strong flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 transition hover:text-gold-200"
          >
            <Icon name="back" size={15} />
            Menyu
          </button>
          <button
            type="button"
            onClick={onPause}
            className="game-control glass-strong flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 transition hover:text-gold-200"
          >
            <Icon name="pause" size={15} />
            Pauza
          </button>
        </div>

        <div className="glass-strong hidden rounded-xl px-3.5 py-2 text-center sm:block">
          <p className="text-[10px] uppercase tracking-[0.24em] text-slate-500">Hudud</p>
          <p className="text-xs font-semibold text-gold-100">{district}</p>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {showFps && (
            <span className="glass-strong flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] tabular-nums text-slate-300">
              <Icon name="gauge" size={13} className="text-teal-300" />
              {fps > 0 ? fps : '–'} FPS
            </span>
          )}
          <span className="glass-strong flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] tabular-nums text-gold-200">
            <Icon name="coins" size={13} />
            {coins.toLocaleString('uz-UZ')}
          </span>
          <button
            type="button"
            data-ui-sound="route" onClick={() => navigate('/bildirishnomalar')}
            className="game-control game-hud-icon glass-strong relative grid h-9 w-9 place-items-center rounded-xl text-slate-300 transition hover:text-gold-200"
            aria-label="Bildirishnomalar"
          >
            <Icon name="bell" size={15} />
            {unread > 0 && (
              <span className="game-badge game-badge--unread absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[9px] font-bold text-navy-950">
                {unread}
              </span>
            )}
          </button>
          <button
            type="button"
            data-ui-sound="route" onClick={() => navigate('/savat')}
            className="game-control game-hud-icon glass-strong relative grid h-9 w-9 place-items-center rounded-xl text-slate-300 transition hover:text-gold-200"
            aria-label="Savat"
          >
            <Icon name="cart" size={15} />
            {cartCount > 0 && (
              <span className="game-badge absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[9px] font-bold text-navy-950">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* daraja chizig'i */}
      <div className="game-surface absolute left-3 top-[58px] w-[168px] px-3 py-2 sm:left-4">
        <div className="flex items-center justify-between text-[10px] text-slate-400">
          <span className="font-semibold text-gold-200">{level}-daraja</span>
          <span className="tabular-nums">{progress}%</span>
        </div>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
          <div className="game-xp-fill h-full rounded-full" style={{ width: `${Math.max(4, progress)}%` }} />
        </div>
      </div>

      {/* o'zaro ta'sir belgisi */}
      {stall && (
        <div className="absolute inset-x-0 bottom-28 flex justify-center">
          <div className="glass-strong flex items-center gap-3 rounded-xl px-4 py-2.5">
            <span className="game-interact-key grid h-7 w-7 place-items-center rounded-md text-xs font-bold text-navy-950">E</span>
            <div>
              <p className="text-xs font-semibold text-slate-100">{stall.name}</p>
              <p className="text-[10px] text-slate-400">Do'konni ochish uchun E ni bosing</p>
            </div>
          </div>
        </div>
      )}

      {/* boshqaruv eslatmasi */}
      {showControls && (
        <div className="game-key-strip absolute bottom-3 left-3 flex flex-wrap gap-1.5 text-[10px] text-slate-400 sm:left-4">
          {[
            ['W A S D', 'yurish'],
            ['Shift', 'yugurish'],
            ['Space', 'sakrash'],
            ['Sichqoncha', 'kamera'],
            ['E', "do'kon"],
            ['B', 'qurish'],
            ['Esc', 'pauza'],
          ].map(([key, label]) => (
            <span key={key} className="game-key px-2 py-1">
              <kbd>{key}</kbd> · {label}
            </span>
          ))}
        </div>
      )}

      {/* grafika tez almashtirish */}
      <div className="game-surface pointer-events-auto absolute bottom-3 right-3 flex items-center gap-1 p-1 sm:right-4">
        {(Object.keys(QUALITY_PRESETS) as Quality[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setQuality(key)}
            aria-pressed={quality === key}
            className="game-control px-2 py-1 text-[10px] font-semibold"
          >
            {QUALITY_PRESETS[key].label}
          </button>
        ))}
      </div>
    </div>
  );
}
