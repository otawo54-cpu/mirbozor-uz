import { Suspense, lazy, useEffect } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import MainMenu from '@/screens/MainMenu';
import Profile from '@/screens/Profile';
import Settings from '@/screens/Settings';
import MarketMap from '@/screens/MarketMap';
import Shops from '@/screens/Shops';
import Orders from '@/screens/Orders';
import Cart from '@/screens/Cart';
import Auth from '@/screens/Auth';
import Team from '@/screens/Team';
import Tasks from '@/screens/Tasks';
import Notifications from '@/screens/Notifications';
import { LogoArtwork } from '@/components/ui/Logo';
import { ToastHost } from '@/components/ui/ToastHost';
import { UiFeedback } from '@/components/ui/UiFeedback';
import { loadGamePage } from '@/game/loadGamePage';
import { useCatalog } from '@/store/catalog';
import { useAuth } from '@/store/auth';
import { useProfile } from '@/store/profile';
import { useNotifications } from '@/store/notifications';
import { useToast } from '@/store/toast';

// Three.js og'ir — faqat o'yin sahifasida yuklanadi (code splitting).
const GamePage = lazy(loadGamePage);
const Admin = lazy(() => import('@/screens/Admin'));
const LOGIN_PANEL_ENABLED = false;

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

function BrandLoading({ message }: { message: string }) {
  return (
    <div className="mirbozor-loading" role="status">
      <LogoArtwork className="mirbozor-logo--splash" priority />
      <span className="signature-loader" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}

function SessionGate({ allowGuest = false, admin = false }: { allowGuest?: boolean; admin?: boolean }) {
  const { restored, user, guest, restoreUnavailable, restore } = useAuth();
  const location = useLocation();
  const game = location.pathname === '/oyin';
  const returnTo = game ? location.pathname + location.search : undefined;
  if (!LOGIN_PANEL_ENABLED && !admin) return <Outlet />;
  if (!restored) return <BrandLoading message="Sessiya tekshirilmoqda…" />;
  if (!user) {
    if (allowGuest && (guest || (game && restoreUnavailable))) return <Outlet />;
    if (restoreUnavailable) {
      return (
        <div className="mirbozor-loading">
          <LogoArtwork className="mirbozor-logo--splash" decorative />
          <p role="status">Server bilan aloqa uzildi. Sessiyani hozircha tekshirib bo‘lmadi.</p>
          <button type="button" className="signature-control" onClick={() => void restore()}>Qayta tekshirish</button>
          <Link to={admin ? '/kirish?admin=1' : '/kirish'} className="signature-control">Kirish sahifasi</Link>
        </div>
      );
    }
    if (admin) return <Navigate to="/kirish?admin=1" replace />;
    return <Navigate to={guest ? '/kirish?rejim=royxat' : '/kirish'} state={{ returnTo }} replace />;
  }
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return <Outlet />;
}

function Home() {
  const user = useAuth((state) => state.user);
  return !LOGIN_PANEL_ENABLED || user ? <MainMenu /> : <Navigate to="/oyin" replace />;
}
export default function App() {
  const loadCatalog = useCatalog((state) => state.load);
  const restoreAuth = useAuth((state) => state.restore);
  const user = useAuth((state) => state.user);
  const pendingLevelUp = useProfile((state) => state.pendingLevelUp);
  const consumeLevelUp = useProfile((state) => state.consumeLevelUp);
  const pushNotification = useNotifications((state) => state.push);
  const pushToast = useToast((state) => state.push);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  // Saqlangan token hali amal qilishini tekshiramiz (sahifa yangilanganda).
  useEffect(() => {
    void restoreAuth();
  }, [restoreAuth]);

  useEffect(() => {
    if (!user || pendingLevelUp <= 0) return;
    const level = consumeLevelUp();
    if (level <= 0) return;
    pushToast('Yangi daraja!', `${level}-darajaga ko'tarildingiz.`, 'success');
    pushNotification('Daraja oshdi', `Tabriklaymiz, siz ${level}-darajaga ko'tarildingiz.`, 'daraja');
  }, [pendingLevelUp, consumeLevelUp, pushNotification, pushToast, user]);

  return (
    <>
      <ScrollToTop />
      <UiFeedback />
      <Suspense
        fallback={<BrandLoading message="Yuklanmoqda…" />}
      >
        <Routes>
          <Route path="/kirish" element={LOGIN_PANEL_ENABLED ? <Auth /> : <Navigate to="/" replace />} />
          <Route element={<SessionGate allowGuest />}>
            <Route path="/" element={<Home />} />
            <Route path="/oyin" element={<GamePage />} />
          </Route>
          <Route element={<SessionGate admin />}>
            <Route path="/admin" element={<Admin />} />
          </Route>
          <Route element={<SessionGate />}>
          <Route path="/profil" element={<Profile />} />
          <Route path="/sozlamalar" element={<Settings />} />
          <Route path="/xarita" element={<MarketMap />} />
          <Route path="/dokonlar" element={<Shops />} />
          <Route path="/buyurtmalar" element={<Orders />} />
          <Route path="/savat" element={<Cart />} />
          <Route path="/jamoa" element={<Team />} />
          <Route path="/vazifalar" element={<Tasks />} />
          <Route path="/bildirishnomalar" element={<Notifications />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <ToastHost />
    </>
  );
}
