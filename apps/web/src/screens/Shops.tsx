import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { Icon } from '@/components/ui/Icon';
import { ProductCard } from '@/components/ui/ProductCard';
import { useCatalog } from '@/store/catalog';
import { useCart } from '@/store/cart';
import { useProfile } from '@/store/profile';
import { useToast } from '@/store/toast';
import { CATEGORY_LABELS, formatSum, type Product } from '@mirbozor/shared';

export default function Shops() {
  const shops = useCatalog((state) => state.shops);
  const products = useCatalog((state) => state.products);
  const source = useCatalog((state) => state.source);
  const loading = useCatalog((state) => state.loading);
  const [selected, setSelected] = useState<string>(shops[0]?.id ?? '');
  const pushToast = useToast((state) => state.push);
  const registerPurchase = useProfile((state) => state.registerPurchase);
  const addToCart = useCart((state) => state.add);
  const navigate = useNavigate();

  const shop = shops.find((item) => item.id === selected) ?? shops[0];
  const shopProducts = products.filter((product) => product.shopId === shop?.id);

  const handleAdd = (product: Product) => {
    addToCart(product.id, 1, product.stock);
    registerPurchase();
    pushToast('Savatga qo‘shildi', `${product.name} — ${formatSum(product.price)}`, 'success');
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Marketplace"
        title="Do'konlar"
        subtitle="3D bozordagi har bir rasta mahsulotlar bilan bog'langan. Mahsulotni savatga qo'shib, test buyurtma yaratishingiz mumkin."
        action={
          <span className="chip">
            <span className={`h-1.5 w-1.5 rounded-full ${source === 'api' ? 'bg-emerald-400' : 'bg-gold-400'}`} />
            {loading ? 'Yuklanmoqda…' : source === 'api' ? 'Server ma’lumotlari' : 'Demo katalog'}
          </span>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <aside className="glass h-fit p-3">
          <p className="px-2 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">Rastalar</p>
          <div className="space-y-1">
            {shops.map((item) => {
              const active = item.id === shop?.id;
              const count = products.filter((product) => product.shopId === item.id).length;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active} onClick={() => setSelected(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left transition ${
                    active ? 'bg-gold-400/10 text-gold-200' : 'text-slate-300 hover:bg-white/[0.04]'
                  }`}
                >
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-md ${
                      active ? 'bg-gold-400/20 text-gold-200' : 'bg-white/[0.05] text-teal-200'
                    }`}
                  >
                    <Icon name="shop" size={15} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold">{item.name}</span>
                    <span className="block truncate text-[10px] text-slate-500">
                      {item.sellerName} · {count} mahsulot
                    </span>
                  </span>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-gold-300" />}
                </button>
              );
            })}
          </div>
        </aside>

        <section>
          {shop ? (
            <>
              <div className="glass mb-4 flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-teal-300/80">
                    {CATEGORY_LABELS[shop.category]}
                  </p>
                  <h2 className="mt-1 font-display text-2xl text-gold-100">{shop.name}</h2>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Sotuvchi: {shop.sellerName} · {shop.district} · reyting {shop.rating.toFixed(1)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button type="button" data-ui-sound="route" onClick={() => navigate('/oyin')} className="btn-ghost px-4 py-2.5 text-xs">
                    <Icon name="pin" size={14} />
                    3D da ko'rish
                  </button>
                  <button type="button" data-ui-sound="route" onClick={() => navigate('/savat')} className="btn-primary px-4 py-2.5 text-xs">
                    <Icon name="cart" size={14} />
                    Savat
                  </button>
                </div>
              </div>

              {shopProducts.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {shopProducts.map((product) => (
                    <ProductCard key={product.id} product={product} onAdd={handleAdd} />
                  ))}
                </div>
              ) : (
                <div className="glass p-10 text-center text-sm text-slate-400">
                  Bu rastada hali mahsulot yo'q. Sotuvchi paneli keyingi bosqichda qo'shiladi.
                </div>
              )}
            </>
          ) : (
            <div className="glass p-10 text-center text-sm text-slate-400">Do'konlar topilmadi.</div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
