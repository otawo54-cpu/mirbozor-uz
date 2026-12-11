import { Link, type LinkProps } from 'react-router-dom';
import { Icon, type IconName } from './Icon';

interface SignatureLinkProps extends LinkProps {
  icon: IconName;
  selected?: boolean;
  trailing?: React.ReactNode;
  sound?: 'back' | 'route' | 'menu';
}

export function SignatureLink({ icon, selected, trailing, sound, className = '', children, ...props }: SignatureLinkProps) {
  return (
    <Link {...props} data-ui-sound={sound} data-selected={selected || undefined} className={'signature-control signature-row ' + className}>
      <Icon name={icon} className="signature-leading" size={18} />
      <span className="signature-label">{children}</span>
      {trailing}
      <Icon name="chevron" className="signature-chevron" size={15} />
    </Link>
  );
}
