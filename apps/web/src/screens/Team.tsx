import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Icon } from '@/components/ui/Icon';

const roles = [
  {
    title: 'Admin',
    description: "Foydalanuvchilar, sotuvchilar, do'konlar va mahsulot moderatsiyasi.",
    status: 'Backend modeli tayyor, panel keyingi bosqichda',
    icon: 'settings' as const,
  },
  {
    title: 'Sotuvchi',
    description: "Shaxsiy do'kon, mahsulot qo'shish, narx va qoldiq boshqaruvi, buyurtmalarni qabul qilish.",
    status: "Ma'lumot modeli tayyor, panel keyingi bosqichda",
    icon: 'shop' as const,
  },
  {
    title: 'Xaridor',
    description: "3D bozorda yurish, mahsulot tanlash, savat va test buyurtma.",
    status: 'Ishlaydi',
    icon: 'user' as const,
  },
];

const roadmap = [
  { title: 'Monorepo arxitektura', detail: 'web, api, shared, game-core ajratildi', done: true },
  { title: 'Bosh menyu va dizayn tizimi', detail: "To'q ko'k, teal, oltin palitra; glassmorphism panellar", done: true },
  { title: '3D bozor hududi', detail: 'Markaziy maydon: 7 rasta, darvoza, favvora, NPC', done: true },
  { title: 'Personaj va kamera', detail: 'WASD, Shift, sichqoncha, third-person, collision', done: true },
  { title: 'Savat va test buyurtmalar', detail: 'Mahalliy saqlash bilan ishlaydi', done: true },
  { title: 'Backend API + MongoDB', detail: 'Auth, mahsulotlar, buyurtmalar — MongoDB talab qiladi', done: false },
  { title: 'Admin / sotuvchi panellari', detail: "Keyingi bosqich", done: false },
  { title: 'Multiplayer (Socket.IO)', detail: "Server skeleti tayyor, sinxronlash hali ulanmagan", done: false },
  { title: 'Desktop va mobil', detail: 'Tauri va sensorli boshqaruv adaptersiz qo‘shimchalari', done: false },
];

export default function Team() {
  return (
    <AppShell>
      <PageHeader
        eyebrow="Loyiha"
        title="Jamoa va rollar"
        subtitle="MIRBOZOR uchta asosiy rol va modulli arxitektura asosida qurilgan. Har bir modul alohida rivojlanadi."
      />

      <div className="grid gap-4 md:grid-cols-3">
        {roles.map((role) => (
          <article key={role.title} className="glass p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-500/15 text-teal-200">
              <Icon name={role.icon} size={19} />
            </span>
            <h2 className="mt-4 font-display text-xl text-gold-100">{role.title}</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">{role.description}</p>
            <p
              className={`mt-4 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                role.status === 'Ishlaydi'
                  ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                  : 'border-white/10 bg-white/[0.03] text-slate-400'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${role.status === 'Ishlaydi' ? 'bg-emerald-400' : 'bg-slate-500'}`} />
              {role.status}
            </p>
          </article>
        ))}
      </div>

      <section className="mt-6 glass-strong p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl text-gold-100">Rivojlanish rejasi</h2>
          <span className="text-[11px] text-slate-500">Bajarilgan bosqichlar ko'rsatilgan</span>
        </div>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {roadmap.map((item) => (
            <div
              key={item.title}
              className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${
                item.done ? 'border-teal-400/25 bg-teal-500/[0.06]' : 'border-white/[0.07] bg-white/[0.02]'
              }`}
            >
              <span
                className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md ${
                  item.done ? 'bg-teal-500/20 text-teal-200' : 'bg-white/[0.05] text-slate-500'
                }`}
              >
                <Icon name={item.done ? 'check' : 'info'} size={13} />
              </span>
              <div>
                <p className="text-xs font-semibold text-slate-200">{item.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 glass p-6">
        <h2 className="text-sm font-semibold text-slate-100">Modullar</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: 'apps/web', detail: 'React, Three.js, UI' },
            { name: 'services/api', detail: 'Express, MongoDB, Socket.IO' },
            { name: 'packages/game-core', detail: 'Harakat, collision, XP' },
            { name: 'packages/shared', detail: 'Umumiy tiplar va formatlar' },
          ].map((module) => (
            <div key={module.name} className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">
              <p className="font-mono text-[11px] text-teal-200">{module.name}</p>
              <p className="mt-1 text-[11px] text-slate-500">{module.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
