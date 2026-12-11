import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Icon } from '@/components/ui/Icon';
import { useNotifications } from '@/store/notifications';

const kindMeta = {
  tizim: { icon: 'info' as const, tone: 'text-teal-200 bg-teal-500/10 border-teal-400/30' },
  xarid: { icon: 'cart' as const, tone: 'text-gold-200 bg-gold-400/10 border-gold-400/30' },
  vazifa: { icon: 'tasks' as const, tone: 'text-sky-200 bg-sky-500/10 border-sky-400/30' },
  daraja: { icon: 'star' as const, tone: 'text-emerald-200 bg-emerald-500/10 border-emerald-400/30' },
};

export default function Notifications() {
  const items = useNotifications((state) => state.items);
  const markAllRead = useNotifications((state) => state.markAllRead);
  const markRead = useNotifications((state) => state.markRead);
  const clear = useNotifications((state) => state.clear);
  const unread = items.filter((item) => !item.read).length;

  return (
    <AppShell>
      <PageHeader
        eyebrow="Markaz"
        title="Bildirishnomalar"
        subtitle="Buyurtmalar, vazifalar va tizim xabarlari. Barchasi brauzerda saqlanadi."
        action={
          <div className="flex gap-2">
            <button type="button" onClick={markAllRead} disabled={unread === 0} className="btn-ghost px-4 py-2.5 text-xs">
              <Icon name="check" size={14} />
              Hammasini o'qilgan qilish
            </button>
            <button type="button" onClick={clear} disabled={items.length === 0} className="btn-ghost px-4 py-2.5 text-xs">
              <Icon name="trash" size={14} />
              Tozalash
            </button>
          </div>
        }
      />

      {items.length === 0 ? (
        <div className="glass flex flex-col items-center gap-3 p-14 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/[0.04] text-slate-500">
            <Icon name="bell" size={24} />
          </span>
          <p className="font-display text-lg text-slate-300">Bildirishnomalar yo'q</p>
          <p className="text-xs text-slate-500">Yangi xabarlar shu yerda paydo bo'ladi.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item) => {
            const meta = kindMeta[item.kind] ?? kindMeta.tizim;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => markRead(item.id)}
                className={`flex w-full items-start gap-4 rounded-xl border px-4 py-3.5 text-left transition ${
                  item.read
                    ? 'border-white/[0.06] bg-white/[0.02]'
                    : 'border-gold-400/25 bg-gold-400/[0.05] hover:bg-gold-400/[0.08]'
                }`}
              >
                <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg border ${meta.tone}`}>
                  <Icon name={meta.icon} size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-100">{item.title}</span>
                    {!item.read && <span className="h-1.5 w-1.5 rounded-full bg-gold-300" />}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-400">{item.body}</span>
                  <span className="mt-1.5 block text-[10px] text-slate-600">
                    {new Date(item.createdAt).toLocaleString('uz-UZ')}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
