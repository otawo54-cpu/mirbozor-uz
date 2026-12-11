import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from '@/components/ui/Icon';
import { JadeInput } from '@/components/ui/JadeControls';
import { LogoArtwork } from '@/components/ui/Logo';
import { ApiError } from '@/lib/api';
import { uiAudio } from '@/lib/uiAudio';
import { useAuth } from '@/store/auth';
import { useToast } from '@/store/toast';
import './Auth.css';

export default function Auth() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { state } = useLocation();
  const adminEntry = params.get('admin') === '1';
  const destination = !adminEntry && typeof state?.returnTo === 'string' && /^\/oyin(?:\?|$)/.test(state.returnTo) ? state.returnTo as string : '/';
  const registerMode = !adminEntry && params.get('rejim') === 'royxat';
  const restored = useAuth((state) => state.restored);
  const user = useAuth((state) => state.user);
  const loading = useAuth((state) => state.loading);
  const continueAsGuest = useAuth((state) => state.continueAsGuest);

  if (restored && user) return <Navigate to={destination} replace />;

  return (
    <div className={registerMode ? 'jade-auth jade-auth--register' : 'jade-auth'}>
      <div className="jade-market-scene" aria-hidden="true">
        <div className="jade-market-window">
          <img src={import.meta.env.BASE_URL + 'branding/mirbozor-market-cinema.webp'} alt="" width={1672} height={941} fetchPriority="high" />
          <span className="jade-market-lantern jade-market-lantern--left" />
          <span className="jade-market-lantern jade-market-lantern--right" />
          <span className="jade-market-crowd" style={{ ['--market-walk-sheet' as string]: 'url("' + import.meta.env.BASE_URL + 'branding/mirbozor-market-walk.webp")' }}>
            <span className="jade-market-walker jade-market-walker--left"><i /></span>
            <span className="jade-market-walker jade-market-walker--center"><i /></span>
            <span className="jade-market-walker jade-market-walker--right"><i /></span>
          </span>
          <span className="jade-market-sparks"><i /><i /><i /><i /></span>
        </div>
      </div>
      <header className="jade-auth-brand">
        <LogoArtwork priority />
      </header>
      <main className="jade-panel jade-auth-panel">
        <span className="jade-corners" aria-hidden="true"><i /><i /><i /><i /></span>
        <AuthForm key={adminEntry ? 'admin' : String(registerMode)} registerMode={registerMode} adminEntry={adminEntry} destination={destination} />
        {!adminEntry && <>
        <div className="jade-auth-divider">yoki</div>
        <button className="jade-button jade-button--secondary" type="button" data-ui-sound="menu" disabled={loading || !restored} onClick={() => {
          continueAsGuest();
          navigate(destination === '/' ? '/oyin' : destination, { replace: true });
        }}>
          <Icon name="user" size={17} /> Mehmon sifatida davom etish
        </button>
        <p className="jade-auth-switch">
          {registerMode ? 'Hisobingiz bormi?' : 'Hisobingiz yo‘qmi?'}{' '}
          <Link to={registerMode ? '/kirish' : '/kirish?rejim=royxat'} state={state} data-ui-sound={registerMode ? 'back' : undefined}>
            {registerMode ? 'Kirish' : 'Ro‘yxatdan o‘tish'}
          </Link>
        </p>
        <Link className="jade-button jade-button--secondary" to="/kirish?admin=1" state={state}>
          <Icon name="lock" size={17} /> Admin sifatida kirish
        </Link>
        </>}
        {adminEntry && <p className="jade-auth-switch"><Link to="/kirish" state={state}>Kirish sahifasiga qaytish</Link></p>}
      </main>
    </div>
  );
}

function AuthForm({ registerMode, adminEntry, destination }: { registerMode: boolean; adminEntry: boolean; destination: string }) {
  const navigate = useNavigate();
  const { login, register, loading, restored } = useAuth();
  const notify = useToast((state) => state.push);
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const [error, setError] = useState<string | null>(null);
  const [mismatch, setMismatch] = useState(false);
  const [showRecoveryInfo, setShowRecoveryInfo] = useState(false);
  const title = adminEntry ? 'Admin kirishi' : registerMode ? 'Ro‘yxatdan o‘tish' : 'Kirish';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || !restored) return;
    setError(null);
    setMismatch(false);
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get('email')).trim();
    const password = String(fields.get('password'));
    if (registerMode && password !== fields.get('confirmation')) {
      setMismatch(true);
      setError('Parollar bir xil bo‘lishi kerak.');
      return;
    }
    uiAudio.playClick();
    try {
      if (registerMode) await register({ name: String(fields.get('name')).trim(), email, password, role });
      else await login(email, password, fields.has('remember'), adminEntry);
      notify(registerMode ? 'Hisob yaratildi' : 'Hisobga kirdingiz', undefined, 'success');
      navigate(destination, { replace: true });
    } catch (problem) {
      setError(problem instanceof ApiError && problem.status === 0
        ? 'Serverga ulanib bo‘lmadi. Qayta urinib ko‘ring yoki mehmon sifatida davom eting.'
        : problem instanceof Error ? problem.message : 'So‘rov bajarilmadi.');
    }
  }

  return (
    <form className="jade-auth-form" onSubmit={submit} aria-busy={loading} aria-labelledby="jade-auth-title">
      <h1 id="jade-auth-title">{title}</h1>
      {registerMode && <JadeInput id="auth-name" name="name" icon="user" label="Ism" placeholder="Ismingiz" autoComplete="name" required minLength={2} maxLength={60} />}
      <JadeInput id="auth-email" name="email" icon="mail" label={adminEntry ? 'Login' : 'Email manzil'} type={adminEntry ? 'text' : 'email'}
        placeholder={adminEntry ? 'admin' : 'siz@misol.uz'} autoComplete="username" autoCapitalize="none" required />
      <JadeInput id="auth-password" name="password" icon="lock" label="Parol" type="password" placeholder={registerMode ? 'Kamida 6 belgi' : 'Parolingiz'}
        autoComplete={registerMode ? 'new-password' : 'current-password'} required minLength={registerMode ? 6 : 1} />
      {registerMode ? (
        <>
          <JadeInput id="auth-confirm" name="confirmation" icon="lock" label="Parolni tasdiqlash" type="password" placeholder="Parolni qayta kiriting"
            autoComplete="new-password" required aria-invalid={mismatch} aria-describedby={mismatch ? 'jade-auth-error' : undefined}
            onChange={() => { if (mismatch) { setMismatch(false); setError(null); } }} />
          <fieldset className="jade-roles">
            <legend>Hisob turi</legend>
            <div>{(['buyer', 'seller'] as const).map((item) => (
              <button type="button" key={item} className="jade-button jade-button--secondary" aria-pressed={role === item} onClick={() => setRole(item)}>
                <Icon name={item === 'buyer' ? 'user' : 'shop'} size={15} />{item === 'buyer' ? 'Xaridor' : 'Sotuvchi'}
              </button>
            ))}</div>
          </fieldset>
        </>
      ) : (
        <>
          <div className="jade-auth-options">
            <label className="jade-checkbox"><input type="checkbox" name="remember" /> Meni eslab qolish</label>
            <button type="button" className="jade-text-button" aria-expanded={showRecoveryInfo} onClick={() => setShowRecoveryInfo(!showRecoveryInfo)}>
              Parolni unutdingizmi?
            </button>
          </div>
          {showRecoveryInfo && <p className="jade-auth-note" role="status">Parolni tiklash xizmati hozircha mavjud emas.</p>}
        </>
      )}
      {error && <p className="jade-auth-error" id="jade-auth-error" role="alert">{error}</p>}
      <button className="jade-button jade-button--primary" type="submit" data-ui-sound="silent" disabled={loading || !restored}>
        <Icon name="lock" size={17} /> {loading ? 'Yuborilmoqda…' : title}
      </button>
    </form>
  );
}
