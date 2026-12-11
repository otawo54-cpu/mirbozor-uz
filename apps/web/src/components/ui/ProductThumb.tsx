import type { ProductCategory } from '@mirbozor/shared';
import { CATEGORY_LABELS } from '@mirbozor/shared';
import { Icon, type IconName } from './Icon';

const categoryStyle: Record<ProductCategory, { color: string; icon: IconName }> = {
  non: { color: '#493b2c', icon: 'shop' },
  gosht: { color: '#462f29', icon: 'shop' },
  'meva-sabzavot': { color: '#344034', icon: 'shop' },
  kiyim: { color: '#3c3545', icon: 'box' },
  texnika: { color: '#2a3b43', icon: 'box' },
  'uy-rozgor': { color: '#413a2d', icon: 'box' },
  'oziq-ovqat': { color: '#2c3d3a', icon: 'shop' },
};

export function ProductThumb({
  category,
  image,
  name,
  className = '',
}: {
  category: ProductCategory;
  image?: string;
  name: string;
  className?: string;
}) {
  const style = categoryStyle[category] ?? categoryStyle.texnika;

  if (image) {
    return <img src={image} alt={name} loading="lazy" className={'h-full w-full object-cover ' + className} />;
  }

  return (
    <div className={'relative flex h-full w-full items-center justify-center overflow-hidden ' + className}
      style={{ background: style.color }} aria-label={name + ' · ' + CATEGORY_LABELS[category]} role="img">
      <Icon name={style.icon} size={29} className="text-gold-200" />
      <span className="absolute bottom-2 left-2 rounded-sm border border-white/10 bg-navy-950/80 px-1.5 py-0.5 text-[10px] text-slate-200">
        {CATEGORY_LABELS[category]}
      </span>
    </div>
  );
}
