import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { CATEGORY_LABELS, ORDER_STATUS_LABELS, formatSum, type Order, type OrderStatus, type Product, type Shop } from '@mirbozor/shared';
import { AppShell, PageHeader } from '@/components/layout/AppShell';
import { apiRequest } from '@/lib/api';
import { useCatalog } from '@/store/catalog';
import { useToast } from '@/store/toast';

const nextStatus: Record<OrderStatus, readonly OrderStatus[]> = {
  yangi: ['tasdiqlangan', 'bekor_qilingan'],
  tasdiqlangan: ['tayyorlanmoqda', 'bekor_qilingan'],
  tayyorlanmoqda: ['yetkazilmoqda', 'bekor_qilingan'],
  yetkazilmoqda: ['yakunlangan'],
  yakunlangan: [],
  bekor_qilingan: [],
};

const categories = Object.entries(CATEGORY_LABELS);
const identifier = { minLength: 2, maxLength: 60, pattern: '[a-z0-9\\-]+' };
type Tab = 'shops' | 'products' | 'orders';
type Data = { shops: Shop[]; products: Product[]; orders: Order[] };
const tabs: Record<Tab, string> = { shops: 'Do‘konlar', products: 'Mahsulotlar', orders: 'Buyurtmalar' };
const message = (error: unknown) => error instanceof Error ? error.message : 'Server so‘rovi bajarilmadi.';

export default function Admin() {
  const [tab, setTab] = useState<Tab>('shops');
  const [data, setData] = useState<Data | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);
  const notify = useToast((state) => state.push);

  const refresh = useCallback(async () => {
    const current = ++generation.current;
    const [shops, products, orders] = await Promise.all([
      apiRequest<{ shops: Shop[] }>('/api/shops'),
      apiRequest<{ products: Product[] }>('/api/products'),
      apiRequest<{ orders: Order[] }>('/api/orders'),
    ]);
    if (generation.current === current) setData({ ...shops, ...products, ...orders });
  }, []);

  useEffect(() => {
    let active = true;
    void refresh().catch((failure: unknown) => { if (active) setError(message(failure)); });
    return () => { active = false; generation.current += 1; };
  }, [refresh]);

  async function update(task: () => Promise<unknown>, success: string, done?: () => void) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await task();
      done?.();
      if (success) notify(success, undefined, 'success');
      await refresh();
      if (success && tab !== 'orders') void useCatalog.getState().load();
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(false);
    }
  }

  function createShop(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const body = { slug: fields.get('slug'), name: fields.get('name'), category: fields.get('category'), district: fields.get('district') };
    void update(() => apiRequest('/api/shops', { method: 'POST', body }), 'Do‘kon yaratildi', () => form.reset());
  }

  function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const body = {
      name: fields.get('name'), shopId: fields.get('shopId'), category: fields.get('category'),
      price: Number(fields.get('price')), stock: Number(fields.get('stock')),
      description: fields.get('description'), image: fields.get('image'),
    };
    const path = '/api/products' + (editing ? '/' + encodeURIComponent(editing.id) : '');
    void update(() => apiRequest(path, {
      method: editing ? 'PATCH' : 'POST',
      body: editing ? body : { ...body, slug: fields.get('slug') },
    }), editing ? 'Mahsulot yangilandi' : 'Mahsulot yaratildi', () => {
      form.reset();
      setEditing(null);
    });
  }

  return (
    <AppShell wide>
      <PageHeader title="Admin panel" subtitle="Serverdagi do‘konlar, mahsulotlar va buyurtmalarni boshqarish." />
      <nav className="mb-5 flex flex-wrap gap-2" aria-label="Admin bo‘limlari">
        {(Object.keys(tabs) as Tab[]).map((item) => (
          <button key={item} type="button" className="signature-control" aria-pressed={tab === item} disabled={busy}
            onClick={() => { setTab(item); setEditing(null); setDeleteId(null); }}>{tabs[item]}</button>
        ))}
        <button type="button" className="signature-control" disabled={busy} onClick={() => void update(async () => {}, '')}>Yangilash</button>
      </nav>
      {error && <p className="glass mb-4 p-3 text-sm" role="alert">{error}</p>}
      {!data && !error && <p role="status">Server ma’lumotlari yuklanmoqda…</p>}
      {data && tab === 'shops' && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <form className="glass grid gap-3 p-5" onSubmit={createShop}>
            <h2 className="font-display text-xl">Do‘kon yaratish</h2>
            <label>Nomi<input className="field" name="name" required minLength={2} maxLength={80} /></label>
            <label>Identifikator<input className="field" name="slug" required {...identifier} placeholder="yangi-dokon" /></label>
            <CategoryField />
            <label>Hudud<input className="field" name="district" required minLength={2} maxLength={60} defaultValue="Markaziy maydon" /></label>
            <button className="btn-primary" disabled={busy}>Yaratish</button>
          </form>
          <section className="glass grid gap-2 p-5">
            <h2 className="font-display text-xl">Do‘konlar</h2>
            {data.shops.length === 0 && <p>Do‘konlar mavjud emas.</p>}
            {data.shops.map((shop) => <p key={shop.id}><strong>{shop.name}</strong> · {shop.district} · {shop.open ? 'Ochiq' : 'Yopiq'}</p>)}
          </section>
        </div>
      )}
      {data && tab === 'products' && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <form key={editing?.id ?? 'new'} className="glass grid gap-3 p-5" onSubmit={saveProduct}>
            <h2 className="font-display text-xl">{editing ? 'Mahsulotni tahrirlash' : 'Mahsulot yaratish'}</h2>
            <label>Nomi<input className="field" name="name" required minLength={2} maxLength={100} defaultValue={editing?.name} /></label>
            {!editing && <label>Identifikator<input className="field" name="slug" required {...identifier} /></label>}
            <label>Do‘kon<select className="field" name="shopId" required defaultValue={editing?.shopId ?? ''}>
              <option value="" disabled>Do‘konni tanlang</option>
              {data.shops.map((shop) => <option key={shop.id} value={shop.id}>{shop.name}</option>)}
            </select></label>
            <CategoryField initial={editing?.category} />
            <div className="grid grid-cols-2 gap-2">
              <label>Narx<input className="field" name="price" type="number" min={0} step={1} required defaultValue={editing?.price} /></label>
              <label>Qoldiq<input className="field" name="stock" type="number" min={0} step={1} required defaultValue={editing?.stock} /></label>
            </div>
            <label>Rasm manzili<input className="field" name="image" maxLength={500} defaultValue={editing?.image} /></label>
            <label>Tavsif<textarea className="field" name="description" maxLength={500} defaultValue={editing?.description} /></label>
            <button className="btn-primary" disabled={busy || !data.shops.length}>Saqlash</button>
            {editing && <button type="button" className="btn-ghost" disabled={busy} onClick={() => setEditing(null)}>Tahrirni bekor qilish</button>}
          </form>
          <section className="glass grid gap-3 p-5">
            <h2 className="font-display text-xl">Mahsulotlar</h2>
            {data.products.length === 0 && <p>Mahsulotlar mavjud emas.</p>}
            {data.products.map((product) => (
              <article key={product.id} className="border-b border-white/10 pb-3">
                <p><strong>{product.name}</strong> · {formatSum(product.price)} · Qoldiq {product.stock}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button className="btn-ghost" disabled={busy} onClick={() => { setEditing(product); setDeleteId(null); }}>Tahrirlash</button>
                  {deleteId === product.id ? <>
                    <button className="btn-ghost" disabled={busy} onClick={() => void update(
                      () => apiRequest('/api/products/' + encodeURIComponent(product.id), { method: 'DELETE' }),
                      'Mahsulot o‘chirildi', () => { setDeleteId(null); if (editing?.id === product.id) setEditing(null); },
                    )}>O‘chirishni tasdiqlash</button>
                    <button className="btn-ghost" disabled={busy} onClick={() => setDeleteId(null)}>Bekor qilish</button>
                  </> : <button className="btn-ghost" disabled={busy} onClick={() => setDeleteId(product.id)}>O‘chirish</button>}
                </div>
              </article>
            ))}
          </section>
        </div>
      )}
      {data && tab === 'orders' && (
        <section className="glass grid gap-3 p-5">
          {data.orders.length === 0 && <p>Buyurtmalar mavjud emas.</p>}
          {data.orders.map((order) => (
            <article key={order.id} className="border-b border-white/10 pb-3">
              <p><strong>#{order.id.slice(-8)}</strong> · {ORDER_STATUS_LABELS[order.status]} · {formatSum(order.total)}</p>
              <p>{order.items.map((item) => item.name + ' × ' + item.quantity).join(', ')}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {nextStatus[order.status].map((status) => (
                  <button key={status} className="btn-ghost" type="button" disabled={busy} onClick={() => void update(
                    () => apiRequest('/api/orders/' + encodeURIComponent(order.id) + '/status', { method: 'PATCH', body: { status } }),
                    'Buyurtma holati yangilandi',
                  )}>{ORDER_STATUS_LABELS[status]}</button>
                ))}
              </div>
            </article>
          ))}
        </section>
      )}
    </AppShell>
  );
}

function CategoryField({ initial }: { initial?: Product['category'] }) {
  return (
    <label>Toifa<select className="field" name="category" defaultValue={initial ?? 'non'}>
      {categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select></label>
  );
}