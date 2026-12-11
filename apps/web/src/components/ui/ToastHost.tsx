import { useToast } from '@/store/toast';
import { Icon } from './Icon';

const toneStyles: Record<string, string> = {
  info: 'border-teal-400/30',
  success: 'border-emerald-400/30',
  warn: 'border-gold-400/40',
};

export function ToastHost() {
  const items = useToast((state) => state.items);
  const dismiss = useToast((state) => state.dismiss);

  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-[80] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
      {items.map((item) => (
        <div
          key={item.id}
          className={`pointer-events-auto flex items-start gap-3 rounded-sm border bg-navy-800 p-3.5 shadow-glass animate-fade-up ${
            toneStyles[item.tone]
          }`}
          role="status"
        >
          <span className="mt-0.5 text-gold-300">
            <Icon name={item.tone === 'warn' ? 'info' : 'check'} size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-100">{item.title}</p>
            {item.body && <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{item.body}</p>}
          </div>
          <button
            type="button"
            onClick={() => dismiss(item.id)} data-ui-sound="back"
            className="signature-control !min-h-8 !px-2 text-xs"
            aria-label="Yopish"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
