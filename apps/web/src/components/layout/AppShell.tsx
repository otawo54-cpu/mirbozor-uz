import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Logo } from '@/components/ui/Logo';
import { Icon } from '@/components/ui/Icon';
import { useProfile } from '@/store/profile';
import { useAuth } from '@/store/auth';
import { useToast } from '@/store/toast';
import { useCart } from '@/store/cart';
import { useNotifications } from '@/store/notifications';
import { useCatalog } from '@/store/catalog';
import { xpProgress, xpForLevel } from '@mirbozor/game-core';

const navItems = [
  { to: '/xarita', label: 'Bozor xaritasi', icon: 'map' as const },
  { to: '/dokonlar', label: "Do'konlar", icon: 'shop' as const },
  { to: '/vazifalar', label: 'Vazifalar', icon: 'tasks' as const },
  { to: '/buyurtmalar', label: 'Buyurtmalar', icon: 'orders' as const },
];

export function AppShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  const profile = useProfile();
  const authUser = useAuth((state) => state.user);
  const logout = useAuth((state) => state.logout);
  const pushToast = useToast((state) => state.push);
  const navigate = useNavigate();
  const cartCount = useCart((state) => state.lines.length);
  const unread = useNotifications((state) => state.items.filter((item) => !item.read).length);
  const source = useCatalog((state) => state.source);
  const progress = xpProgress({ xp: profile.xp, level: profile.level });

  return (
    <div className="theme-shell relative min-h-screen bg-navy-950">

      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-navy-950/85 ">
        <div className={`mx-auto flex h-16 items-center gap-4 px-4 sm:px-6 ${wide ? 'max-w-[1600px]' : 'max-w-7xl'}`}>
          <Logo compact />

          <nav className="ml-4 hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className="signature-control"
              >
                <Icon name={item.icon} size={16} />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-gold-300 sm:inline-flex">
              <Icon name="coins" size={14} />
              {profile.coins.toLocaleString('uz-UZ')}
              <span className="font-normal text-slate-500">coin</span>
            </span>

            {cartCount > 0 && (
              <button
                type="button"
                data-ui-sound="route" onClick={() => navigate('/savat')}
                className="relative rounded-lg border border-white/10 bg-white/[0.04] p-2 text-slate-300 transition hover:border-gold-400/40 hover:text-gold-200"
                aria-label="Savat"
              >
                <Icon name="cart" size={17} />
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-teal-400 px-1 text-[10px] font-bold text-navy-950">
                  {cartCount}
                </span>
              </button>
            )}

            <button
              type="button"
              data-ui-sound="route" onClick={() => navigate('/bildirishnomalar')}
              className="relative rounded-lg border border-white/10 bg-white/[0.04] p-2 text-slate-300 transition hover:border-gold-400/40 hover:text-gold-200"
              aria-label="Bildirishnomalar"
            >
              <Icon name="bell" size={17} />
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-gold-300 " />
              )}
            </button>

            <button
              type="button"
              data-ui-sound="route" onClick={() => navigate('/profil')}
              className="group flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] py-1.5 pl-1.5 pr-3 transition hover:border-gold-400/40"
            >
              <span className="grid h-8 w-8 place-items-center rounded-sm bg-gold-300 text-sm font-bold text-navy-950">
                {profile.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden text-left leading-tight sm:block">
                <span className="block text-xs font-semibold text-slate-200">{authUser?.name ?? profile.name}</span>
                <span className="block text-[10px] text-slate-500">
                  {authUser ? 'Hisob ulangan' : `${profile.level}-daraja · ${Math.round(progress * 100)}%`}
                </span>
              </span>
            </button>

            {authUser ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/kirish', { replace: true });
                  pushToast('Hisobdan chiqdingiz', undefined, 'info');
                }}
                className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-slate-400 transition hover:border-rose-400/40 hover:text-rose-200"
                data-ui-sound="back" data-ui-return="/kirish" aria-label="Hisobdan chiqish"
                title="Hisobdan chiqish"
              >
                <Icon name="logout" size={16} />
              </button>
            ) : (
              <button
                type="button"
                data-ui-sound="route" onClick={() => navigate('/kirish')}
                className="hidden items-center gap-1.5 rounded-lg border border-teal-400/30 bg-teal-500/15 px-3 py-2 text-xs font-semibold text-teal-200 transition hover:border-teal-300/60 sm:inline-flex"
              >
                <Icon name="user" size={15} />
                Kirish
              </button>
            )}
          </div>
        </div>
      </header>

      <main className={`relative mx-auto px-4 pb-16 pt-8 sm:px-6 ${wide ? 'max-w-[1600px]' : 'max-w-7xl'}`}>{children}</main>

      <footer className="relative border-t border-white/[0.06] px-6 py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-[11px] text-slate-600 sm:flex-row">
          <p>MIRBOZOR · 3D virtual bozor · barcha buyurtmalar test rejimida</p>
          <p className="flex items-center gap-2">
            <span
              className={`h-1.5 w-1.5 rounded-full ${source === 'api' ? 'bg-emerald-400' : 'bg-gold-400'}`}
            />
            {source === 'api' ? 'API ulangan' : 'Demo ma’lumotlar (API ulanmagan)'}
            <span className="text-slate-700">·</span>
            keyingi daraja: {xpForLevel(profile.level)} XP
          </p>
        </div>
      </footer>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="theme-page-heading mb-8 flex flex-wrap items-end justify-between gap-4 animate-fade-up">
      <div>
        {eyebrow && (
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-teal-300/80">{eyebrow}</p>
        )}
        <h1 className="font-display text-3xl text-gold-100 sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
