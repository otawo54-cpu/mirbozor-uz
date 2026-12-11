import { useEffect, useRef } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { uiAudio } from '@/lib/uiAudio';
import { useSettings } from '@/store/settings';

const controlSelector = 'button, a[href], select, [role="button"], input[type="button"], input[type="submit"]';

function control(target: EventTarget | null) {
  const element = target instanceof Element ? target.closest(controlSelector) : null;
  return element && !element.matches(':disabled, [aria-disabled="true"]') ? element : null;
}

export function UiFeedback() {
  const location = useLocation();
  const navigation = useNavigationType();
  const navigate = useNavigate();
  const current = location.pathname + location.search;
  const previous = useRef(current);
  const backRoute = useRef<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const settings = useSettings.getState();
      uiAudio.setVolume(settings.volume, settings.uiAudio);
      uiAudio.setMuted(settings.uiAudio.muted);
    };
    sync();
    const unsubscribe = useSettings.subscribe((state, old) => {
      if (state.volume !== old.volume || state.uiAudio !== old.uiAudio) sync();
    });

    const unlock = (event: Event) => {
      if (event.isTrusted) uiAudio.unlock();
    };
    const hover = (event: PointerEvent) => {
      const target = control(event.target);
      if (event.pointerType !== 'mouse' || !target || target.getAttribute('data-ui-hover') === 'off') return;
      if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return;
      uiAudio.playHover();
    };
    const focus = (event: FocusEvent) => {
      const target = control(event.target);
      if (target?.matches(':focus-visible') && target.getAttribute('data-ui-hover') !== 'off') uiAudio.playHover();
    };
    const clickTarget = (event: MouseEvent) => event.button === 0 && !event.ctrlKey && !event.metaKey &&
      !event.shiftKey && !event.altKey ? control(event.target) : null;
    const press = (event: MouseEvent) => {
      const target = clickTarget(event);
      const sound = target?.getAttribute('data-ui-sound');
      if (sound === 'menu') uiAudio.playMenuPress();
      if (sound !== 'back' || !target) return;
      const next = target instanceof HTMLAnchorElement ? target.pathname + target.search : target.getAttribute('data-ui-return');
      if (next && next !== window.location.pathname + window.location.search) backRoute.current = next;
      uiAudio.playBack();
    };
        const click = (event: MouseEvent) => {
      const target = clickTarget(event);
      if (target && !target.hasAttribute('data-ui-sound') && !target.matches('a[href], select')) uiAudio.playClick();
    };
     const change = (event: Event) => {
      if (control(event.target)?.matches('select')) uiAudio.playClick();
    };

    uiAudio.preload();
    document.addEventListener('pointerdown', unlock, true);
    document.addEventListener('pointerup', unlock, true);
    document.addEventListener('keydown', unlock, true);
    document.addEventListener('pointerover', hover);
    document.addEventListener('focusin', focus);
    document.addEventListener('click', press, true);
    document.addEventListener('click', click);
    document.addEventListener('change', change);
    return () => {
      unsubscribe();
      document.removeEventListener('pointerdown', unlock, true);
      document.removeEventListener('pointerup', unlock, true);
      document.removeEventListener('keydown', unlock, true);
      document.removeEventListener('pointerover', hover);
      document.removeEventListener('focusin', focus);
      document.removeEventListener('click', press, true);
      document.removeEventListener('click', click);
      document.removeEventListener('change', change);
    };
  }, []);

  useEffect(() => {
    if (current === previous.current) return;
    previous.current = current;
    const handledBack = backRoute.current === current || backRoute.current === window.location.pathname + window.location.search;
    backRoute.current = null;
    if (handledBack) return;
    if (navigation === 'POP') uiAudio.playBack();
    else uiAudio.playTransition();
  }, [current, navigation]);

  useEffect(() => {
    if (location.pathname === '/kirish' || location.pathname === '/' || (location.pathname === '/oyin' && new URLSearchParams(location.search).get('tekshiruv') !== '1')) return;
    const back = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.key !== 'Escape' ||
        (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable], [role="textbox"]'))) return;
      event.preventDefault();
      uiAudio.playBack();
      const destination = location.pathname === '/oyin' ? '/oyin' : '/';
      backRoute.current = destination;
      navigate(destination);
    };
    window.addEventListener('keydown', back);
    return () => window.removeEventListener('keydown', back);
  }, [location.pathname, location.search, navigate]);
  return null;
}
