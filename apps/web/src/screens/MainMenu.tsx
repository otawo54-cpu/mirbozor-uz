import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from '@/components/ui/Icon';
import { LogoArtwork } from '@/components/ui/Logo';
import { SignatureLink } from '@/components/ui/SignatureControl';
import { loadGamePage } from '@/game/loadGamePage';
import { uiAudio } from '@/lib/uiAudio';
import { useAuth } from '@/store/auth';
import { useCart } from '@/store/cart';
import { useCatalog } from '@/store/catalog';
import { useNotifications } from '@/store/notifications';
import { useProfile } from '@/store/profile';
import { taskState, xpForLevel, xpProgress } from '@mirbozor/game-core';
import { version } from '../../package.json';
import './MainMenu.css';

const menuGroups: { label: string; entries: { to: string; icon: IconName; label: string }[] }[] = [
  {
    label: 'Shahar',
    entries: [
      { to: '/oyin', icon: 'play', label: 'Bozorga kirish' },
      { to: '/oyin?tekshiruv=1', icon: 'pin', label: 'Shaharni ko‘zdan kechirish' },
      { to: '/xarita', icon: 'map', label: 'Bozor xaritasi' },
      { to: '/dokonlar', icon: 'shop', label: 'Do‘konlar' },
    ],
  },
  {
    label: 'O‘yinchi',
    entries: [
      { to: '/profil', icon: 'user', label: 'Personaj' },
      { to: '/vazifalar', icon: 'tasks', label: 'Vazifalar' },
      { to: '/jamoa', icon: 'users', label: 'Jamoa' },
    ],
  },
  { label: 'Tizim', entries: [{ to: '/sozlamalar', icon: 'settings', label: 'Sozlamalar' }] },
];

const entries = menuGroups.flatMap((group) => group.entries);

function preloadWorld() {
  void loadGamePage().catch(() => undefined);
}

function ServerStatus() {
  const source = useCatalog((state) => state.source);
  const loading = useCatalog((state) => state.loading);
  const error = useCatalog((state) => state.error);
  const label = loading ? 'Server tekshirilmoqda' : source === 'api' ? 'API ulangan' : error ? 'API bilan aloqa yo‘q · Demo' : 'Demo rejimi · API sozlanmagan';
  return (
    <span className="market-server" role="status" data-connected={source === 'api'}>
      <span aria-hidden="true" />
      {label}
    </span>
  );
}

export default function MainMenu() {
  const profile = useProfile();
  const isAdmin = useAuth((state) => state.user?.role === 'admin');
  const cartCount = useCart((state) => state.lines.length);
  const unread = useNotifications((state) => state.items.filter((item) => !item.read).length);
  const unfinished = taskState({ ...profile, steps: 0 }).filter((task) => task.value < task.target).length;
  const menu = useRef<HTMLElement>(null);
  const selectedRef = useRef(0);
  const [selected, setSelected] = useState(0);

  function select(index: number) {
    selectedRef.current = index;
    setSelected(index);
  }

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
        (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]'))) return;
      const links = menu.current?.querySelectorAll<HTMLAnchorElement>('a');
      if (!links?.length) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        links[(selectedRef.current + step + links.length) % links.length].focus();
      } else if (event.key === 'Enter' && document.activeElement === document.body) {
        event.preventDefault();
        if (!event.repeat) links[selectedRef.current].click();
      } else if (event.key === 'Escape' && !event.repeat) {
        event.preventDefault();
        uiAudio.playBack();
        links[0].focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <div className="market-menu">
      <img className="market-background" src={import.meta.env.BASE_URL + 'menu-gate.webp'} alt="" fetchPriority="high" />
      <header className="market-header">
        <div className="market-brand">
          <LogoArtwork variant="compact" priority />
        </div>
        <div className="market-header-tools">
          <Link data-ui-sound="menu" className="signature-control market-player" to="/profil" aria-label="O‘yinchi profili">
            <span className="market-avatar" aria-hidden="true">{profile.name.slice(0, 1).toUpperCase()}</span>
            <span className="market-player-info">
              <strong>{profile.name}</strong>
              <small>{profile.level}-daraja <span>·</span> {profile.xp}/{xpForLevel(profile.level)} XP</small>
              <progress max={1} value={xpProgress(profile)} aria-label="Daraja bo‘yicha XP" />
            </span>
          </Link>
          <Link data-ui-sound="menu" to="/profil" className="signature-control market-icon" aria-label={profile.coins + ' virtual tanga'}>
            <Icon name="coins" size={17} />
            <strong>{profile.coins.toLocaleString('uz-UZ')}</strong>
          </Link>
          <Link data-ui-sound="menu" to="/bildirishnomalar" className="signature-control market-icon" aria-label={'Bildirishnomalar (' + unread + ')'}>
            <Icon name="bell" size={18} />
            {unread > 0 && <span className="market-badge" aria-hidden="true">{unread}</span>}
          </Link>
        </div>
      </header>

      <main className="market-content">
        <div className="market-navigation">
          <h1>Asosiy menyu</h1>
          <nav className="market-links" ref={menu} aria-label="Asosiy menyu">
            {menuGroups.map((group) => (
              <div key={group.label} className="market-link-group" role="group" aria-label={group.label}>
                {group.entries.map((entry) => {
                  const index = entries.indexOf(entry);
                  return (
                    <SignatureLink key={entry.to} to={entry.to} icon={entry.icon} sound="menu"
                      selected={selected === index}
                      onFocus={() => {
                        select(index);
                        if (index < 2) preloadWorld();
                      }}
                      onPointerEnter={() => {
                        if (!menu.current?.contains(document.activeElement) || !document.activeElement?.matches(':focus-visible')) select(index);
                        if (index < 2) preloadWorld();
                      }}
                      trailing={entry.icon === 'tasks' && unfinished > 0
                        ? <span className="market-task-count" aria-label={unfinished + ' ta bajarilmagan vazifa'}>{unfinished}</span>
                        : undefined}
                    >
                      {entry.label}
                    </SignatureLink>
                  );
                })}
              </div>
            ))}
           </nav>

          <nav className="market-quick" aria-label="Tezkor menyu">
            <Link data-ui-sound="menu" className="signature-control" to="/savat"><Icon name="cart" size={15} /> Savat{cartCount > 0 && <small>{cartCount}</small>}</Link>
            <Link data-ui-sound="menu" className="signature-control" to="/buyurtmalar"><Icon name="orders" size={15} /> Buyurtmalar</Link>
            <Link data-ui-sound="menu" className="signature-control" to="/profil"><Icon name="star" size={15} /> Yutuqlar</Link>
            {isAdmin && <Link className="signature-control" to="/"><Icon name="settings" size={15} /> Admin panel</Link>}
          </nav>
        </div>
        <aside className="market-location" aria-label="Shahar haqida">
          <div className="market-location-heading"><Icon name="pin" size={17} /><h2>Janubiy darvoza</h2></div>
          <ServerStatus />
          <p>Shaharni ko‘zdan kechirishda sichqoncha bilan rakursni aylantiring.</p>
        </aside>
      </main>

      <footer className="market-footer">
        <div className="market-keys" aria-label="Klaviatura boshqaruvi">
          <span><kbd>↑</kbd><kbd>↓</kbd> Tanlash</span>
          <span><kbd>Enter</kbd> Ochish</span>
          <span><kbd>Esc</kbd> Orqaga</span>
        </div>
        <div className="market-build"><span>v{version}</span></div>
      </footer>
    </div>
  );
}
