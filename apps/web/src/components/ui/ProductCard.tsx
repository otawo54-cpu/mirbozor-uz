import type { Product } from '@mirbozor/shared';
import { formatSum } from '@mirbozor/shared';
import { Icon } from './Icon';
import { ProductThumb } from './ProductThumb';
import { useCart } from '@/store/cart';

export function ProductCard({
  product,
  onAdd,
  compact = false,
}: {
  product: Product;
  onAdd?: (product: Product) => void;
  compact?: boolean;
}) {
  const quantity = useCart((state) => state.lines.find((line) => line.productId === product.id)?.quantity ?? 0);
  const setQuantity = useCart((state) => state.setQuantity);

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] transition hover:border-gold-400/35 hover:bg-white/[0.05] ${
        compact ? '' : ''
      }`}
    >
      <div className={compact ? 'h-24' : 'h-32'}>
        <ProductThumb category={product.category} image={product.image} name={product.name} />
      </div>

      <div className="flex flex-1 flex-col p-3">
        <h3 className="truncate text-[13px] font-semibold text-slate-100" title={product.name}>
          {product.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500">{product.description}</p>

        <div className="mt-2 flex items-center gap-2 text-[10px] text-slate-500">
          <Icon name="star" size={11} className="text-gold-300" />
          {product.seller}
          <span className="text-slate-700">·</span>
          <span className={product.stock > 0 ? 'text-teal-200' : 'text-rose-300'}>
            {product.stock > 0 ? `${product.stock} dona` : 'Tugagan'}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <p className="text-sm font-bold text-gold-200">{formatSum(product.price)}</p>

          {quantity > 0 ? (
            <div className="flex items-center gap-1 rounded-lg border border-teal-400/40 bg-teal-500/10 p-0.5">
              <button
                type="button"
                onClick={() => setQuantity(product.id, quantity - 1, product.stock)}
                className="grid h-6 w-6 place-items-center rounded-md text-teal-100 transition hover:bg-teal-500/25"
                aria-label="Kamaytirish"
              >
                <Icon name="minus" size={12} />
              </button>
              <span className="min-w-5 text-center text-xs font-bold text-teal-100">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(product.id, quantity + 1, product.stock)}
                className="grid h-6 w-6 place-items-center rounded-md text-teal-100 transition hover:bg-teal-500/25"
                aria-label="Ko'paytirish"
              >
                <Icon name="plus" size={12} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => (onAdd ? onAdd(product) : useCart.getState().add(product.id, 1, product.stock))}
              className="inline-flex items-center gap-1 rounded-lg border border-gold-400/35 bg-gold-400/10 px-2.5 py-1.5 text-[11px] font-semibold text-gold-200 transition hover:bg-gold-400/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Icon name="cart" size={12} />
              Savatga
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
