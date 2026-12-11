import { useState, type InputHTMLAttributes } from 'react';
import { Icon, type IconName } from './Icon';

export function JadeInput({ label, icon, id, type, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; icon: IconName; id: string }) {
  const [visible, setVisible] = useState(false);
  const password = type === 'password';
  return (
    <div className="jade-field">
      <label htmlFor={id}>{label}</label>
      <div className="jade-field-frame">
        <Icon name={icon} size={18} aria-hidden="true" />
        <input {...props} id={id} type={password && visible ? 'text' : type} />
        {password && (
          <button className="jade-utility" type="button" aria-label={visible ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
            aria-pressed={visible} onClick={() => setVisible(!visible)}>
            <Icon name={visible ? 'eye-off' : 'eye'} size={19} />
          </button>
        )}
      </div>
    </div>
  );
}
