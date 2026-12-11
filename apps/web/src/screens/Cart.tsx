import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Icon } from '@/components/ui/Icon';
import { ProductThumb } from '@/components/ui/ProductThumb';
import { useCart } from '@/store/cart';
import { useCatalog } from '@/store/catalog';
import { useOrders } from '@/store/orders';
import { useAuth } from '@/store/auth';
import { useProfile } from '@/store/profile';
import { useToast } from '@/store/toast';
import { useNotifications } from '@/store/notifications';
import { cartTotal, formatSum, type CartLine, type Product } from '@mirbozor/shared';
import { apiAvailable } from '@/lib/api';

interface DetailedLine {
  line: CartLine;
  product: Product;
}

export default function Cart() {
  const lines = useCart((state) => state.lines);
  const setQuantity = useCart((state) => state.setQuantity);
  const remove = useCart((state) => state.remove);
  const clear = useCart((state) => state.clear);
  const products = useCatalog((state) => state.products);
  const source = useCatalog((state) => state.source);
  const placeOrder = useOrders((state) => state.placeOrder);
  const placeRemote = useOrders((state) => state.placeRemote);
  const authUser = useAuth((state) => state.user);
  const grantXp = useProfile((state) => state.grantXp);
  const pushToast = useToast((state) => state.push);
  const pushNotification = useNotifications((state) => state.push);
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const serverMode = Boolean(authUser) && apiAvailable;

  const detailed = lines
    .map((line) => {
      const product = products.find((item) => item.id === line.productId);
      return product ? { line, product } : null;
    })
    .filter((entry): entry is DetailedLine => entry !== null);

  const total = cartTotal(lines, products);

  const checkout = async () => {
    if (detailed.length === 0 || submitting) return;
    setCheckoutError(null);

    // Hisobga kirilgan bo'lsa buyurtma serverga yoziladi: narx/qoldiq serverda tekshiriladi.
    if (serverMode) {
      setSubmitting(true);
      try {
        const order = await placeRemote(
          detailed.map(({ line, product }) => ({ productId: product.id, quantity: line.quantity })),
        );
        clear();
        grantXp(25);
        pushToast(
          'Buyurtma serverga yuborildi',
          `№ ${order.id.slice(0, 8).toUpperCase()} · ${formatSum(order.total)}`,
          'success',
        );
        pushNotification(
          'Buyurtma qabul qilindi',
          `${formatSum(order.total)} — test buyurtma. To'lov hali olinmaydi.`,
          'xarid',
        );
        navigate('/buyurtmalar');
      } catch (error) {
        setCheckoutError(error instanceof Error ? error.message : 'Buyurtma yaratilmadi');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const order = placeOrder(
      detailed.map(({ line, product }) => ({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: line.quantity,
      })),
      total,
    );
    clear();
    grantXp(25);
    pushToast('Test buyurtma yaratildi', `Buyurtma raqami: ${order.id.slice(0, 8)}`, 'success');
    pushNotification('Buyurtma qabul qilindi', `${formatSum(total)} — test buyurtma. To'lov hali olinmaydi.`, 'xarid');
    navigate('/buyurtmalar');
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Xarid"
        title="Savat"
        subtitle="Barcha buyurtmalar test rejimida yaratiladi — haqiqiy pul yechilmaydi. Summa serverda qayta tekshiriladi."
        action={
          <span className="chip">
            <Icon name="info" size={13} className="text-gold-300" />
            {source === 'api' ? 'Narxlar serverdan' : 'Demo narxlar'}
          </span>
        }
      />

      {detailed.length === 0 ? (
        <div className="glass flex flex-col items-center gap-4 p-14 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-white/[0.04] text-slate-500">
            <Icon name="cart" size={28} />
          </span>
          <div>
            <p className="font-display text-xl text-slate-200">Savat bo'sh</p>
            <p className="mt-1 text-sm text-slate-500">Bozorda rastaga yaqinlashing yoki do'konlar ro'yxatidan mahsulot tanlang.</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => navigate('/dokonlar')} className="btn-primary">
              <Icon name="shop" size={16} />
              Do'konlarga o'tish
            </button>
            <button type="button" onClick={() => navigate('/oyin')} className="btn-ghost">
              <Icon name="play" size={16} />
              3D bozor
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <section className="space-y-2">
            {detailed.map(({ line, product }) => (
              <div key={product.id} className="glass flex items-center gap-4 p-3.5">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                  <ProductThumb category={product.category} image={product.image} name={product.name} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-100">{product.name}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {product.seller} · {formatSum(product.price)} / dona
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex items-center rounded-lg border border-white/10 bg-white/[0.03]">
                      <button
                        type="button"
                        onClick={() => setQuantity(product.id, line.quantity - 1, product.stock)}
                        className="grid h-7 w-7 place-items-center text-slate-300 transition hover:text-white"
                        aria-label="Kamaytirish"
                      >
                        <Icon name="minus" size={12} />
                      </button>
                      <span className="min-w-7 text-center text-xs font-bold text-slate-100">{line.quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(product.id, line.quantity + 1, product.stock)}
                        className="grid h-7 w-7 place-items-center text-slate-300 transition hover:text-white"
                        aria-label="Ko'paytirish"
                      >
                        <Icon name="plus" size={12} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(product.id)}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-500 transition hover:text-rose-300"
                    >
                      <Icon name="trash" size={12} />
                      O'chirish
                    </button>
                  </div>
                </div>
                <p className="text-sm font-bold text-gold-200">{formatSum(product.price * line.quantity)}</p>
              </div>
            ))}

            <button
              type="button"
              onClick={clear}
              className="mt-2 text-[11px] text-slate-500 transition hover:text-rose-300"
            >
              Savatni tozalash
            </button>
          </section>

          <aside className="glass-strong h-fit p-5">
            <h2 className="text-sm font-semibold text-slate-100">Buyurtma xulosasi</h2>
            <div className="mt-4 space-y-2 text-xs">
              {detailed.map(({ line, product }) => (
                <div key={product.id} className="flex justify-between gap-3 text-slate-400">
                  <span className="truncate">
                    {product.name} × {line.quantity}
                  </span>
                  <span className="shrink-0 text-slate-300">{formatSum(product.price * line.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="my-4 h-px bg-white/[0.08]" />
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-400">Jami</span>
              <span className="font-display text-2xl text-gold-200">{formatSum(total)}</span>
            </div>

            <button type="button" onClick={() => void checkout()} className="btn-gold mt-5 w-full" disabled={submitting}>
              <Icon name="check" size={16} />
              {submitting ? 'Yuborilmoqda…' : serverMode ? 'Buyurtma berish' : 'Test buyurtma yaratish'}
            </button>

            {checkoutError && (
              <p className="mt-3 flex items-start gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/10 px-2.5 py-2 text-[10px] leading-relaxed text-rose-200">
                <Icon name="info" size={12} className="mt-0.5 shrink-0" />
                {checkoutError}
              </p>
            )}

            <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-slate-500">
              <Icon name="info" size={12} className="mt-0.5 shrink-0" />
              {serverMode
                ? "Buyurtma serverga yoziladi; yakuniy summa va qoldiq u yerda qayta tekshiriladi."
                : "Hisobsiz buyurtma faqat shu qurilmada saqlanadi."}
            </p>

            {!serverMode && (
              <p className="mt-2 text-center text-[10px] text-slate-500">
                Serverga saqlash uchun{' '}
                <Link to="/kirish" className="text-gold-300 underline decoration-gold-400/40 hover:text-gold-200">
                  hisobga kiring
                </Link>
                .
              </p>
            )}
          </aside>
        </div>
      )}
    </AppShell>
  );
}
