import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { STALL_BY_ID, type StallDef } from '@mirbozor/game-core';
import { CATEGORY_LABELS, formatSum } from '@mirbozor/shared';
import { Icon } from '@/components/ui/Icon';
import { ProductThumb } from '@/components/ui/ProductThumb';
import { useCatalog } from '@/store/catalog';
import { useCart } from '@/store/cart';
import { useToast } from '@/store/toast';
import { useScene } from '@/store/scene';

interface ShopPanelProps {
  stallId: string;
  onClose: () => void;
}

export function ShopPanel({ stallId, onClose }: ShopPanelProps) {
  const navigate = useNavigate();
  const stall: StallDef | undefined = STALL_BY_ID[stallId];
  const products = useCatalog((state) => state.products);
  const shops = useCatalog((state) => state.shops);
  const source = useCatalog((state) => state.source);
  const add = useCart((state) => state.add);
  const lines = useCart((state) => state.lines);
  const pushToast = useToast((state) => state.push);
  const closeStall = useScene((state) => state.closeStall);

  const shop = useMemo(() => shops.find((item) => item.id === stall?.shopId), [shops, stall?.shopId]);
  const items = useMemo(() => products.filter((item) => item.shopId === stall?.shopId), [products, stall?.shopId]);
  const cartCount = lines.reduce((total, line) => total + line.quantity, 0);

  if (!stall) return null;

  return (
    <div className="absolute inset-0 z-20 flex justify-end">
      <button
        type="button"
        aria-label="Fonni yopish" data-ui-hover="off" data-ui-sound="back"
        onClick={() => {
          closeStall();
          onClose();
        }}
        className="game-shade absolute inset-0 cursor-default"
      />

      <aside className="game-surface game-shop-panel relative flex h-full w-full max-w-[440px] flex-col">
        <header className="border-b border-white/[0.07] px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.24em] text-teal-300">
                {stall.category ? CATEGORY_LABELS[stall.category as keyof typeof CATEGORY_LABELS] ?? stall.category : ''}
              </p>
              <h2 className="game-title mt-1 truncate font-display text-2xl">{stall.name}</h2>
              <p className="mt-1 text-[11px] text-slate-400">
                Sotuvchi: <span className="text-slate-200">{shop?.sellerName ?? '—'}</span>
                {source === 'demo' && <span className="ml-2 rounded bg-white/[0.06] px-1.5 py-0.5 text-[9px] text-slate-500">demo</span>}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                closeStall();
                onClose();
              }}
              className="game-control grid h-9 w-9 place-items-center"
              aria-label="Yopish" data-ui-sound="back"
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {items.length === 0 ? (
            <div className="game-tile mt-10 p-8 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-white/[0.04] text-slate-500">
                <Icon name="box" size={20} />
              </span>
              <p className="mt-3 text-sm font-semibold text-slate-200">Mahsulot yo'q</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                Bu rastada hozircha mahsulot ro'yxatga olinmagan. Sotuvchi paneli keyingi bosqichda qo'shiladi.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((product) => {
                const inCart = lines.find((line) => line.productId === product.id)?.quantity ?? 0;
                const soldOut = product.stock <= 0;

                return (
                  <div
                    key={product.id}
                    className="game-tile flex gap-3 p-2.5"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                      <ProductThumb category={product.category} image={product.image} name={product.name} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-100">{product.name}</p>
                      <p className="mt-0.5 line-clamp-2 text-[10px] leading-relaxed text-slate-500">{product.description}</p>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-gold-200">{formatSum(product.price)}</span>
                        <button
                          type="button"
                          disabled={soldOut}
                          onClick={() => {
                            add(product.id, 1, product.stock);
                            pushToast("Savatga qo'shildi", product.name, 'success');
                          }}
                          className={`game-control flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold transition ${
                            soldOut
                              ? 'cursor-not-allowed bg-white/[0.04] text-slate-600'
                              : 'bg-teal-500/20 text-teal-100 hover:bg-teal-500/30'
                          }`}
                        >
                          <Icon name="plus" size={11} />
                          {soldOut ? 'Tugagan' : inCart > 0 ? `Savatda (${inCart})` : "Qo'shish"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <footer className="border-t border-white/[0.07] px-4 py-4">
          <div className="mb-3 flex items-center justify-between text-[11px] text-slate-400">
            <span>Savatda {cartCount} ta mahsulot</span>
            <button type="button" data-ui-sound="route" onClick={() => navigate('/buyurtmalar')} className="text-slate-400 underline-offset-2 hover:text-gold-200 hover:underline">
              Buyurtmalar
            </button>
          </div>
          <button
            type="button"
            data-ui-sound="route" onClick={() => navigate('/savat')}
            className="game-primary btn-primary w-full justify-center py-3 text-sm"
          >
            <Icon name="cart" size={16} />
            Savatni ko'rish
          </button>
          <p className="mt-2 text-center text-[10px] text-slate-600">
            Hozircha faqat test buyurtmalar — real to'lov keyingi bosqichda.
          </p>
        </footer>
      </aside>
    </div>
  );
}
