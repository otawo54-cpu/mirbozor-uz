import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Icon } from '@/components/ui/Icon';
import { useProfile } from '@/store/profile';
import { useToast } from '@/store/toast';
import { taskState } from '@mirbozor/game-core';

export default function Tasks() {
  const profile = useProfile();
  const pushToast = useToast((state) => state.push);

  const tasks = taskState({
    visitedDistricts: profile.visitedDistricts,
    purchases: profile.purchases,
    steps: 0,
    interactions: profile.interactions,
  });

  return (
    <AppShell>
      <PageHeader
        eyebrow="O'yin mexanikasi"
        title="Kunlik vazifalar"
        subtitle="Vazifalar 3D bozordagi harakatlaringiz asosida hisoblanadi. Mukofot — XP va virtual coin, ularni real pulga almashtirib bo'lmaydi."
        action={
          <span className="chip">
            <Icon name="coins" size={13} className="text-gold-300" />
            {profile.coins.toLocaleString('uz-UZ')} coin
          </span>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {tasks.map((task) => {
            const claimed = profile.claimedTasks.includes(task.id);
            const done = task.value >= task.target;
            const percent = Math.min(100, Math.round((task.value / task.target) * 100));

            return (
              <article key={task.id} className={`glass p-5 ${done && !claimed ? 'border-gold-400/30' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold text-slate-100">{task.title}</h2>
                      {done && (
                        <span className="rounded-full border border-teal-400/40 bg-teal-500/10 px-2 py-0.5 text-[10px] font-semibold text-teal-200">
                          Bajarildi
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">{task.description}</p>
                  </div>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="chip text-teal-200">+{task.rewardXp} XP</span>
                    <span className="chip text-gold-200">+{task.rewardCoins} coin</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        done ? 'bg-gradient-to-r from-teal-400 to-gold-300' : 'bg-teal-500/70'
                      }`}
                      style={{ width: `${Math.max(2, percent)}%` }}
                    />
                  </div>
                  <span className="text-[11px] tabular-nums text-slate-400">
                    {Math.min(task.value, task.target)} / {task.target}
                  </span>
                  <button
                    type="button"
                    disabled={!done || claimed}
                    onClick={() => {
                      profile.claimTask(task.id, task.rewardXp, task.rewardCoins);
                      pushToast('Mukofot olindi', `+${task.rewardXp} XP, +${task.rewardCoins} coin`, 'success');
                    }}
                    className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${
                      claimed
                        ? 'cursor-default bg-white/[0.04] text-slate-500'
                        : done
                          ? 'bg-gold-400 text-navy-950 hover:brightness-110'
                          : 'cursor-not-allowed bg-white/[0.04] text-slate-600'
                    }`}
                  >
                    {claimed ? 'Olindi' : done ? 'Mukofotni olish' : 'Bajarilmagan'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <aside className="space-y-3">
          <div className="glass p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Daraja</h2>
            <p className="mt-2 font-display text-3xl text-gold-200">{profile.level}</p>
            <p className="mt-1 text-[11px] text-slate-500">
              {profile.xp} XP yig'ilgan · {profile.purchases} xarid harakati
            </p>
          </div>

          <div className="glass p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Mukofot qoidalari</h2>
            <ul className="mt-3 space-y-2 text-[11px] leading-relaxed text-slate-400">
              <li className="flex gap-2">
                <Icon name="check" size={13} className="mt-0.5 shrink-0 text-teal-300" />
                Virtual coin faqat o'yin ichida ishlatiladi.
              </li>
              <li className="flex gap-2">
                <Icon name="check" size={13} className="mt-0.5 shrink-0 text-teal-300" />
                Coinlarni real pulga almashtirish funksiyasi yo'q.
              </li>
              <li className="flex gap-2">
                <Icon name="check" size={13} className="mt-0.5 shrink-0 text-teal-300" />
                Real xaridlar alohida hisoblanadi (so'm balansi).
              </li>
            </ul>
          </div>

          <div className="glass p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Eslatma</h2>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
              Kunlik vazifalar hozircha brauzerda saqlanadi va avtomatik yangilanmaydi — serverga ko'chirish keyingi
              bosqichda amalga oshiriladi.
            </p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
