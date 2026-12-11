import { useNavigate } from 'react-router-dom';
import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Icon } from '@/components/ui/Icon';
import { useProfile } from '@/store/profile';
import { useOrders } from '@/store/orders';
import { DISTRICTS, xpForLevel, xpProgress } from '@mirbozor/game-core';
import { formatSum } from '@mirbozor/shared';

const AVATARS = [
  { name: 'Zumrad', from: '#17A39B', to: '#0A4F52' },
  { name: 'Oltin', from: '#D4AF6A', to: '#8C6E1C' },
  { name: 'Tungi', from: '#3B5B8C', to: '#131F33' },
  { name: 'Baqir', from: '#B05A3C', to: '#4A2116' },
];

export default function Profile() {
  const profile = useProfile();
  const orders = useOrders((state) => state.orders);
  const navigate = useNavigate();
  const progress = xpProgress({ xp: profile.xp, level: profile.level });
  const spent = orders.filter((order) => order.status !== 'bekor_qilingan').reduce((sum, order) => sum + order.total, 0);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Shaxsiy kabinet"
        title="O'yinchi profili"
        subtitle="Daraja, XP, virtual coinlar va bozor bo'ylab kashfiyot natijalari shu sahifada saqlanadi."
        action={
          <button type="button" data-ui-sound="route" onClick={() => navigate('/oyin')} className="btn-gold">
            <Icon name="play" size={16} />
            Bozorga kirish
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="glass-strong p-6">
          <div className="flex flex-wrap items-center gap-5">
            <div
              className="grid h-20 w-20 place-items-center rounded-sm text-3xl font-bold text-navy-950"
              style={{ background: `linear-gradient(140deg, ${AVATARS[profile.avatar].from}, ${AVATARS[profile.avatar].to})` }}
            >
              {profile.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <label className="label" htmlFor="profile-name">
                Ismingiz
              </label>
              <input
                id="profile-name"
                className="field max-w-sm"
                value={profile.name}
                maxLength={24}
                onChange={(event) => profile.setName(event.target.value)}
                placeholder="Ismingizni kiriting"
              />
              <p className="mt-2 text-[11px] text-slate-500">Ism brauzerda saqlanadi (backend auth keyingi bosqichda).</p>
            </div>
          </div>

          <div className="mt-6">
            <p className="label">Avatar</p>
            <div className="flex flex-wrap gap-2">
              {AVATARS.map((avatar, index) => (
                <button
                  key={avatar.name}
                  type="button"
                  aria-pressed={profile.avatar === index} onClick={() => profile.setAvatar(index)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    profile.avatar === index
                      ? 'border-gold-400/60 bg-gold-400/10 text-gold-200'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25'
                  }`}
                >
                  <span
                    className="h-5 w-5 rounded-md"
                    style={{ background: `linear-gradient(140deg, ${avatar.from}, ${avatar.to})` }}
                  />
                  {avatar.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <div className="flex items-baseline justify-between">
              <p className="text-sm font-semibold text-slate-200">
                {profile.level}-daraja
                <span className="ml-2 text-xs font-normal text-slate-500">
                  {profile.xp} / {xpForLevel(profile.level)} XP
                </span>
              </p>
              <span className="text-xs text-slate-500">{Math.round(progress * 100)}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gold-300 transition-all duration-700"
                style={{ width: `${Math.max(3, progress * 100)}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              Keyingi darajagacha {Math.max(0, xpForLevel(profile.level) - profile.xp)} XP. XP bozorda yangi hududlar
              kashf qilish va sotuvchilar bilan suhbatlashish orqali beriladi.
            </p>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          <StatCard label="Virtual coin" value={profile.coins.toLocaleString('uz-UZ')} hint="Faqat o'yin ichida" tone="gold" />
          <StatCard label="Haqiqiy balans" value={formatSum(profile.sumBalance)} hint="To'lov hali ulanmagan" />
          <StatCard label="Kashf qilingan hudud" value={`${profile.visitedDistricts.length} / ${DISTRICTS.length}`} hint="3D bozor xaritasi" />
          <StatCard label="Suhbatlar" value={String(profile.interactions)} hint="Rastalar bilan aloqa" />
          <StatCard label="Buyurtmalar" value={String(orders.length)} hint="Barchasi test rejimida" />
          <StatCard label="Xarid summasi" value={formatSum(spent)} hint="Virtual hisob-kitob" />
        </section>
      </div>

      <section className="mt-6 glass p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl text-gold-100">Kashf qilingan hududlar</h2>
          <span className="text-[11px] text-slate-500">3D sahnada yaqinlashganda belgilanadi</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {DISTRICTS.map((district) => {
            const visited = profile.visitedDistricts.includes(district.id);
            return (
              <span
                key={district.id}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                  visited
                    ? 'border-teal-400/40 bg-teal-500/10 text-teal-100'
                    : 'border-white/10 bg-white/[0.02] text-slate-500'
                }`}
              >
                <Icon name={visited ? 'check' : 'pin'} size={13} />
                {district.name}
              </span>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}

function StatCard({ label, value, hint, tone }: { label: string; value: string; hint: string; tone?: 'gold' }) {
  return (
    <div className="glass p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className={`mt-2 font-display text-2xl ${tone === 'gold' ? 'text-gold-200' : 'text-slate-100'}`}>{value}</p>
      <p className="mt-1 text-[11px] text-slate-500">{hint}</p>
    </div>
  );
}
