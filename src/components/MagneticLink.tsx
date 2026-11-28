import { useEffect, useRef } from 'react';
import type { AnchorHTMLAttributes } from 'react';

interface MagneticLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  hint: string;
  onHint: (hint: string) => void;
  onHoverSound: () => void;
}

export function MagneticLink({
  hint,
  onHint,
  onHoverSound,
  children,
  ...props
}: MagneticLinkProps) {
  const link = useRef<HTMLAnchorElement>(null);
  const enter = useRef(() => {});
  const leave = useRef(() => {});

  useEffect(() => {
    const element = link.current;
    const icon = element?.querySelector('img');
    if (!element || !icon) return;
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const fullMotion = element.closest('[data-motion-preference="full"]') !== null;
    const state = { x: 0, y: 0, scale: 1, rotation: 0 };
    const velocity = { x: 0, y: 0, scale: 0, rotation: 0 };
    const target = { ...state };
    let hovering = false;
    let focused = false;
    let frame = 0;
    let lastTime = 0;
    const draw = () => {
      icon.style.transform = `translate3d(${state.x}px, ${state.y}px, 0) rotate(${state.rotation}deg) scale(${state.scale})`;
    };
    const update = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000 || 1 / 60, 1 / 30);
      lastTime = time;
      let moving = false;
      for (const key of ['x', 'y', 'scale', 'rotation'] as const) {
        velocity[key] += ((target[key] - state[key]) * 300 - velocity[key] * 19) * dt;
        state[key] += velocity[key] * dt;
        if (Math.abs(target[key] - state[key]) > 0.001 || Math.abs(velocity[key]) > 0.001)
          moving = true;
        else state[key] = target[key];
      }
      draw();
      frame = moving ? requestAnimationFrame(update) : 0;
    };
    const wake = () => {
      if (media?.matches && !fullMotion) {
        cancelAnimationFrame(frame);
        frame = 0;
        Object.assign(state, { x: 0, y: 0, scale: 1, rotation: 0 });
        draw();
      } else if (!frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(update);
      }
    };
    const activate = (x = 0, y = 0) => {
      if (!hovering) {
        hovering = true;
        onHoverSound();
        onHint(hint);
      }
      Object.assign(target, { x, y, scale: 1.5, rotation: 10 });
      element.dataset.magnetic = 'active';
      wake();
    };
    const reset = () => {
      if (focused) return;
      if (!hovering) return;
      element.dataset.magnetic = 'idle';
      if (hovering) {
        hovering = false;
        if (!document.querySelector('[data-magnetic="active"]')) onHint('');
      }
      Object.assign(target, { x: 0, y: 0, scale: 1, rotation: 0 });
      element.dataset.magnetic = 'idle';
      wake();
    };
    enter.current = () => {
      focused = true;
      activate();
    };
    leave.current = () => {
      focused = false;
      reset();
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      if (document.querySelector('dialog[open]')) {
        focused = false;
        reset();
        return;
      }
      const bounds = element.getBoundingClientRect();
      const dx = event.clientX - (bounds.left + bounds.width / 2);
      const dy = event.clientY - (bounds.top + bounds.height / 2);
      const distance = Math.hypot(dx, dy);
      if (distance < bounds.width * (hovering ? 1.25 : 1)) {
        activate(
          Math.max(-25, Math.min(25, dx * 0.5)),
          Math.max(-22, Math.min(22, dy * 0.4)),
        );
      } else reset();
    };
    const exit = () => {
      focused = false;
      reset();
    };
    window.addEventListener('pointermove', move);
    document.documentElement.addEventListener('pointerleave', exit);
    window.addEventListener('blur', exit);
    media?.addEventListener('change', wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', exit);
      window.removeEventListener('blur', exit);
      media?.removeEventListener('change', wake);
      icon.style.transform = '';
    };
  }, [hint, onHint, onHoverSound]);

  return (
    <a
      {...props}
      ref={link}
      data-magnetic="idle"
      onFocus={() => enter.current()}
      onBlur={() => leave.current()}
      onPointerDown={(event) => {
        if (event.pointerType === 'touch') onHoverSound();
      }}
    >
      {children}
    </a>
  );
}
