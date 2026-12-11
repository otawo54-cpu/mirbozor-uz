import { Link } from 'react-router-dom';
import './Logo.css';

const files = {
  full: { name: 'transparent', width: 1354, height: 901 },
  compact: { name: 'compact', width: 550, height: 122 },
  icon: { name: 'icon', width: 80, height: 80 },
};

export function LogoArtwork({ variant = 'full', className = '', decorative = false, priority = false }: {
  variant?: keyof typeof files;
  className?: string;
  decorative?: boolean;
  priority?: boolean;
}) {
  const { name, width, height } = files[variant];
  const base = import.meta.env.BASE_URL + 'branding/mirbozor-';
  return (
    <img className={'mirbozor-logo mirbozor-logo--' + variant + ' ' + className}
      src={base + name + '.webp'}
      srcSet={variant === 'full' ? base + 'display.webp 720w, ' + base + 'transparent.webp 1354w' : undefined}
      sizes={variant === 'full' ? '(max-width: 480px) 82vw, 395px' : undefined}
      alt={decorative ? '' : variant === 'icon' ? 'MIRBOZOR' : 'MIRBOZOR — VIRTUAL BOZOR OLAMI'}
      width={width} height={height} draggable={false} decoding="async"
      fetchPriority={priority ? 'high' : undefined} />
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="mirbozor-logo-link" aria-label="MIRBOZOR bosh sahifa">
      <LogoArtwork variant={compact ? 'compact' : 'full'} decorative />
    </Link>
  );
}
