import { useNavigate } from 'react-router-dom';
import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Icon } from '@/components/ui/Icon';
import { DISTRICTS, STALLS, FOUNTAIN, REST_AREA } from '@mirbozor/game-core';
import { useProfile } from '@/store/profile';
import { useToast } from '@/store/toast';
import { useCatalog } from '@/store/catalog';

/** 2D xarita — 3D sahnadagi koordinatalar asosida chiziladi (game-core). */
const scale = 4.2;
const center = 0;
const toSvg = (x: number, z: number) => ({ cx: 220 + (x - center) * scale, cy: 220 + (z - center) * scale });

export default function MarketMap() {
  const navigate = useNavigate();
  const visited = useProfile((state) => state.visitedDistricts);
  const pushToast = useToast((state) => state.push);
  const shops = useCatalog((state) => state.shops);

  const enterDistrict = (districtId: string, name: string) => {
    pushToast('Hududga o‘tish', `${name} hududiga 3D bozorda olib boriladi.`, 'info');
    navigate(`/oyin?hudud=${districtId}`);
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Navigatsiya"
        title="Bozor xaritasi"
        subtitle="Markaziy maydon tuzilmasi. Hududni tanlasangiz, 3D sahnada shu rastaning yonidan boshlaysiz."
        action={
          <button type="button" data-ui-sound="route" onClick={() => navigate('/oyin')} className="btn-primary">
            <Icon name="play" size={16} />
            O'yinni boshlash
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="glass-strong relative overflow-hidden p-4 sm:p-6">
          <svg viewBox="0 0 440 440" className="relative mx-auto w-full max-w-[620px]" role="img" aria-label="Markaziy bozor xaritasi">
            <defs>
              <pattern id="map-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M20 0H0V20" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1" />
              </pattern>
              <linearGradient id="map-plaza" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#202624" />
                <stop offset="100%" stopColor="#131817" />
              </linearGradient>
            </defs>

            <circle cx="220" cy="220" r="205" fill="url(#map-plaza)" stroke="rgba(212,175,106,0.25)" />
            <rect x="15" y="15" width="410" height="410" rx="205" fill="url(#map-grid)" opacity="0.7" />
            <circle cx="220" cy="220" r="150" fill="none" stroke="rgba(76,195,186,0.18)" strokeDasharray="4 8" />

            {/* Janubdagi darvoza uchun xarita chetidagi yo'nalish belgisi */}
            {(() => {
              const p = { cx: 220, cy: 411 };
              return (
                <g>
                  <rect x={p.cx - 46} y={p.cy - 8} width="92" height="16" rx="4" fill="rgba(212,175,106,0.22)" stroke="rgba(212,175,106,0.65)" />
                  <text x={p.cx} y={p.cy + 4} textAnchor="middle" fontSize="10" fill="#E4C892" letterSpacing="2">
                    DARVOZA
                  </text>
                </g>
              );
            })()}

            {/* favvora */}
            {(() => {
              const p = toSvg(FOUNTAIN.x, FOUNTAIN.z);
              return (
                <g opacity="0.9">
                  <circle cx={p.cx} cy={p.cy} r={FOUNTAIN.radius * scale * 0.72} fill="rgba(23,163,155,0.14)" stroke="rgba(76,195,186,0.45)" />
                  <circle cx={p.cx} cy={p.cy} r="6" fill="#4CC3BA" opacity="0.8" />
                </g>
              );
            })()}

            {/* dam olish hududi */}
            {(() => {
              const p = toSvg(REST_AREA.x, REST_AREA.z);
              return (
                <g>
                  <rect x={p.cx - 28} y={p.cy - 13} width="56" height="26" rx="6" fill="rgba(46,125,91,0.18)" stroke="rgba(76,195,186,0.35)" />
                  <text x={p.cx} y={p.cy + 4} textAnchor="middle" fontSize="9" fill="rgba(142,220,213,0.9)">
                    DAM OLISH
                  </text>
                </g>
              );
            })()}

            {/* rastalar */}
            {STALLS.map((stall) => {
              const p = toSvg(stall.x, stall.z);
              const district = DISTRICTS.find((d) => d.id === stall.id);
              const discovered = district ? visited.includes(district.id) : false;
              return (
                <g
                  key={stall.id}
                  className="cursor-pointer"
                  data-ui-sound="route" onClick={() => enterDistrict(stall.id, stall.name)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      if (!event.repeat) enterDistrict(stall.id, stall.name);
                    }
                  }}
                >
                  <rect
                    x={p.cx - 23}
                    y={p.cy - 11}
                    width="46"
                    height="22"
                    rx="6"
                    fill={discovered ? 'rgba(23,163,155,0.22)' : 'rgba(255,255,255,0.05)'}
                    stroke={discovered ? 'rgba(76,195,186,0.75)' : 'rgba(255,255,255,0.18)'}
                    className="transition hover:stroke-gold-400"
                  />
                  <text x={p.cx} y={p.cy + 3} textAnchor="middle" fontSize="7" fill={discovered ? '#8EDCD5' : '#B6C2CE'}>
                    {stall.name.length > 14 ? `${stall.name.slice(0, 13)}…` : stall.name}
                  </text>
                </g>
              );
            })}

            <text x="220" y="425" textAnchor="middle" fontSize="8" fill="rgba(148,163,184,0.55)" letterSpacing="1.5">
              MARKAZIY MAYDON · 100 × 100 M
            </text>
          </svg>
        </section>

        <aside className="space-y-3">
          <div className="glass p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">Hududlar</h2>
              <span className="text-[11px] text-slate-500">
                {visited.length} / {DISTRICTS.length} kashf qilingan
              </span>
            </div>
            <div className="mt-3 space-y-1.5">
              {DISTRICTS.map((district) => {
                const stall = STALLS.find((s) => s.id === district.id);
                const discovered = visited.includes(district.id);
                return (
                  <button
                    key={district.id}
                    type="button"
                    data-ui-sound="route" onClick={() => enterDistrict(district.id, district.name)}
                    className="flex w-full items-center gap-3 rounded-lg border border-transparent px-2.5 py-2 text-left transition hover:border-white/10 hover:bg-white/[0.04]"
                  >
                    <span
                      className={`grid h-7 w-7 place-items-center rounded-md ${
                        discovered ? 'bg-teal-500/20 text-teal-200' : 'bg-white/[0.05] text-slate-500'
                      }`}
                    >
                      <Icon name={discovered ? 'check' : 'pin'} size={13} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-slate-200">{district.name}</span>
                      <span className="block text-[10px] text-slate-500">
                        {stall ? `Do'kon: ${shops.find((s) => s.id === stall.shopId)?.sellerName ?? '—'}` : 'Umumiy hudud'}
                      </span>
                    </span>
                    <Icon name="chevron" size={13} className="text-slate-600" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="glass p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">1-bosqich holati</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Markaziy maydon to'liq ishlaydi: 7 rasta, darvoza, favvora va dam olish hududi. Boshqa bozor hududlari
              arxitektura buzilmasdan keyingi bosqichlarda qo'shiladi.
            </p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
