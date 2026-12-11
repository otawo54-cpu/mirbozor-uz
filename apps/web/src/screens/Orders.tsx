import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Icon } from '@/components/ui/Icon';
import { useOrders } from '@/store/orders';
import { useAuth } from '@/store/auth';
import { useCart } from '@/store/cart';
import { useToast } from '@/store/toast';
import { ORDER_STATUS_LABELS, formatSum, type OrderStatus } from '@mirbozor/shared';
import { apiAvailable } from '@/lib/api';

const statusTone: Record<OrderStatus, string> = {
  yangi: 'border-gold-400/40 bg-gold-400/10 text-gold-200',
  tasdiqlangan: 'border-teal-400/40 bg-teal-500/10 text-teal-200',
  tayyorlanmoqda: 'border-sky-400/40 bg-sky-500/10 text-sky-200',
  yetkazilmoqda: 'border-indigo-400/40 bg-indigo-500/10 text-indigo-200',
  yakunlangan: 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200',
  bekor_qilingan: 'border-rose-400/40 bg-rose-500/10 text-rose-200',
};

const flow: OrderStatus[] = ['yangi', 'tasdiqlangan', 'tayyorlanmoqda', 'yetkazilmoqda', 'yakunlangan'];

export default function Orders() {
  const localOrders = useOrders((state) => state.orders);
  const remoteOrders = useOrders((state) => state.remoteOrders);
  const remoteLoading = useOrders((state) => state.remoteLoading);
  const remoteError = useOrders((state) => state.remoteError);
  const loadRemote = useOrders((state) => state.loadRemote);
  const cancel = useOrders((state) => state.cancel);
  const setStatus = useOrders((state) => state.setStatus);
  const authUser = useAuth((state) => state.user);
  const addToCart = useCart((state) => state.add);
  const pushToast = useToast((state) => state.push);
  const navigate = useNavigate();

  const serverMode = Boolean(authUser) && apiAvailable;
  const orders = serverMode ? remoteOrders : localOrders;

  useEffect(() => {
    if (serverMode) void loadRemote();
  }, [serverMode, loadRemote]);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Buyurtmalar"
        title="Buyurtmalar tarixi"
        subtitle="Barcha buyurtmalar test rejimida. Haqiqiy to'lov faqat to'lov provayderi xavfsizlik tekshiruvlaridan so'ng ulanadi."
        action={
          <div className="flex flex-wrap gap-2">
            {serverMode && (
              <button type="button" onClick={() => void loadRemote()} className="btn-ghost" disabled={remoteLoading}>
                <Icon name="chevron" size={16} className="rotate-90" />
                {remoteLoading ? 'Yangilanmoqda…' : 'Yangilash'}
              </button>
            )}
            <button type="button" onClick={() => navigate('/dokonlar')} className="btn-ghost">
              <Icon name="shop" size={16} />
              Xaridni davom ettirish
            </button>
          </div>
        }
      />

      {serverMode && (
        <div className="mb-4 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
          <span className="chip">
            <Icon name="user" size={12} className="text-teal-300" />
            {authUser?.name} · server buyurtmalari
          </span>
          <span>Holatni sotuvchi boshqaradi.</span>
        </div>
      )}

      {serverMode && remoteError && (
        <div className="glass mb-4 flex flex-wrap items-center justify-between gap-3 border-rose-400/30 p-3 text-[11px] text-rose-200">
          <span className="flex items-center gap-1.5">
            <Icon name="info" size={13} className="shrink-0" />
            {remoteError}
          </span>
          <button type="button" onClick={() => void loadRemote()} className="btn-ghost px-3 py-1.5 text-[11px]">
            Qayta urinish
          </button>
        </div>
      )}

      {serverMode && remoteLoading && orders.length === 0 ? (
        <div className="glass grid place-items-center p-14 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold-400/30 border-t-gold-300" />
          <p className="mt-3 text-xs text-slate-500">Buyurtmalar yuklanmoqda…</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="glass flex flex-col items-center gap-4 p-14 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-white/[0.04] text-slate-500">
            <Icon name="orders" size={28} />
          </span>
          <div>
            <p className="font-display text-xl text-slate-200">Hali buyurtma yo'q</p>
            <p className="mt-1 text-sm text-slate-500">
              {serverMode
                ? "Hisobingizda hali buyurtma yo'q. Savatni to'ldirib, birinchi buyurtmani yarating."
                : "Savatni to'ldirib, test buyurtma yarating."}
            </p>
          </div>
          {serverMode ? (
            <button type="button" onClick={() => navigate('/dokonlar')} className="btn-primary">
              <Icon name="shop" size={16} />
              Do'konlarga o'tish
            </button>
          ) : (
            <button type="button" onClick={() => navigate('/oyin')} className="btn-primary">
              <Icon name="play" size={16} />
              Bozorga kirish
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const stepIndex = flow.indexOf(order.status);
            return (
              <article key={order.id} className="glass p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-100">№ {order.id.slice(0, 8).toUpperCase()}</p>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusTone[order.status]}`}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                      {order.test && (
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-400">
                          TEST
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {new Date(order.createdAt).toLocaleString('uz-UZ')} · {order.items.length} xil mahsulot
                    </p>
                  </div>
                  <p className="font-display text-xl text-gold-200">{formatSum(order.total)}</p>
                </div>

                <div className="mt-4 space-y-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                  {order.items.map((item) => (
                    <div key={item.productId} className="flex justify-between gap-3 text-xs text-slate-400">
                      <span className="truncate">
                        {item.name} × {item.quantity}
                      </span>
                      <span className="shrink-0">{formatSum(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                {order.status !== 'bekor_qilingan' && order.status !== 'yakunlangan' && (
                  <div className="mt-4 flex items-center gap-1.5">
                    {flow.map((status, index) => (
                      <div key={status} className="flex flex-1 flex-col gap-1.5">
                        <div className={`h-1 rounded-full ${index <= stepIndex ? 'bg-teal-400' : 'bg-white/10'}`} />
                        <span className={`text-[9px] ${index <= stepIndex ? 'text-teal-200' : 'text-slate-600'}`}>
                          {ORDER_STATUS_LABELS[status]}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      order.items.forEach((item) => addToCart(item.productId, item.quantity));
                      pushToast('Savatga qaytarildi', "Buyurtma mahsulotlari savatga qo'shildi.", 'info');
                      navigate('/savat');
                    }}
                    className="btn-ghost px-3 py-2 text-[11px]"
                  >
                    <Icon name="cart" size={13} />
                    Qayta buyurtma
                  </button>

                  {order.status === 'yangi' && !serverMode && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setStatus(order.id, 'tasdiqlangan');
                          pushToast('Buyurtma tasdiqlandi', "Test rejimida sotuvchi tasdig'i simulyatsiya qilindi.", 'success');
                        }}
                        className="btn-primary px-3 py-2 text-[11px]"
                      >
                        <Icon name="check" size={13} />
                        Tasdiqlash (demo)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          cancel(order.id);
                          pushToast('Buyurtma bekor qilindi', undefined, 'warn');
                        }}
                        className="btn-ghost px-3 py-2 text-[11px]"
                      >
                        <Icon name="close" size={13} />
                        Bekor qilish
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
