import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { avatarLooks, sceneCopy, sceneSettings, resolveQuality } from '../data/scene';
import type { ScenePalette, SceneStatus } from '../data/scene';
import { SceneBoundary } from './SceneBoundary';
import { useMediaQuery, useSceneActivity } from './useSceneActivity';
import { supportsWebGL2 } from './webgl';

interface ExperienceProps {
  appearance?: number;
  styleRevision?: number;
  dancing?: boolean;
  onAppearanceChange?: () => void;
  onStatusChange?: (status: SceneStatus) => void;
  onMotionChange?: (paused: boolean) => void;
  suspended?: boolean;
}

export function Experience({
  appearance = 0,
  styleRevision = 0,
  dancing = false,
  onAppearanceChange,
  onStatusChange,
  onMotionChange,
  suspended = false,
}: ExperienceProps) {
  const [status, setStatus] = useState<SceneStatus>('checking');
  const [attempt, setAttempt] = useState(0);
  const [palette, setPalette] = useState<ScenePalette | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)', true);
  const modestViewport = useMediaQuery('(max-width: 760px), (pointer: coarse)', true);
  const inView = useSceneActivity(viewport);
  const active = inView && !suspended;
  const modestDevice =
    modestViewport ||
    (typeof navigator !== 'undefined' && navigator.hardwareConcurrency <= 4);
  const quality = resolveQuality('auto', modestDevice);
  const mounted = status === 'loading' || status === 'ready';
  const animate = sceneSettings.motionPreference === 'full' || !reducedMotion;
  const LazyScene = useMemo(() => lazy(() => import('./SceneCanvas')), [attempt]);

  const start = useCallback(() => {
    pointer.current = { x: 0, y: 0 };
    setAttempt((value) => value + 1);
    setStatus(supportsWebGL2() ? 'loading' : 'unavailable');
  }, []);

  const fail = useCallback(() => {
    setStatus((value) => (value === 'loading' || value === 'ready' ? 'error' : value));
  }, []);

  const ready = useCallback(() => {
    setStatus((value) => (value === 'loading' ? 'ready' : value));
  }, []);

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);
    const localStyles = getComputedStyle(viewport.current ?? document.documentElement);
    const color = (name: string) =>
      styles.getPropertyValue(`--color-${name}`).trim() || '#000000';
    setPalette({
      background: color('background'),
      surface: color('surface'),
      text: color('text'),
      muted: color('muted'),
      accent: localStyles.getPropertyValue('--mascot-accent').trim() || color('accent'),
      line: color('line'),
    });
  }, [appearance]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('view') === '2d')
      setStatus('disabled');
    else start();
  }, [start]);

  useEffect(() => {
    onStatusChange?.(status);
  }, [status, onStatusChange]);
  useEffect(() => {
    onMotionChange?.(!animate || !active || !mounted);
  }, [animate, active, mounted, onMotionChange]);

  useEffect(() => {
    setStatus((value) => (value === 'ready' ? 'loading' : value));
  }, [quality]);

  useEffect(() => {
    if (status !== 'loading' || !active) return;
    const timeout = window.setTimeout(fail, sceneSettings.loadingTimeout);
    return () => window.clearTimeout(timeout);
  }, [status, active, fail]);

  useEffect(() => {
    const home = viewport.current?.closest<HTMLElement>('.immersive-home');
    if (!home) return;
    const move = (event: PointerEvent) => {
      if (!animate || event.pointerType === 'touch') return;
      const bounds = home.getBoundingClientRect();
      pointer.current = {
        x: Math.max(
          -1,
          Math.min(1, ((event.clientX - bounds.left) / bounds.width) * 2 - 1),
        ),
        y: Math.max(
          -1,
          Math.min(1, 1 - ((event.clientY - bounds.top) / bounds.height) * 2),
        ),
      };
    };
    const reset = () => {
      pointer.current = { x: 0, y: 0 };
    };
    home.addEventListener('pointermove', move);
    home.addEventListener('pointerleave', reset);
    return () => {
      home.removeEventListener('pointermove', move);
      home.removeEventListener('pointerleave', reset);
    };
  }, [animate]);

  return (
    <figure className="experience">
      <div
        className="experience-viewport"
        ref={viewport}
        aria-busy={status === 'checking' || status === 'loading'}
      >
        {status !== 'ready' && (
          <div className="experience-placeholder" aria-hidden="true">
            <img src={avatarLooks[appearance % avatarLooks.length].preview} alt="" />
          </div>
        )}
        {mounted && palette && (
          <div
            className={`experience-canvas ${status === 'ready' ? 'is-ready' : ''}`}
            aria-hidden="true"
          >
            <SceneBoundary key={attempt} onFailure={fail}>
              <Suspense fallback={null}>
                <LazyScene
                  appearance={appearance}
                  styleRevision={styleRevision}
                  dancing={dancing}
                  palette={palette}
                  quality={quality}
                  animate={animate}
                  active={active}
                  loading={status === 'loading'}
                  pointer={pointer}
                  onReady={ready}
                  onFailure={fail}
                  onAppearanceChange={onAppearanceChange}
                />
              </Suspense>
            </SceneBoundary>
          </div>
        )}
      </div>
      <figcaption className="experience-caption">
        <span className="experience-title">{sceneCopy.title}</span>
        <span className="experience-status" role="status">
          {status === 'ready' && (modestViewport || !animate)
            ? sceneCopy.readyStatic
            : sceneCopy.statuses[status]}
        </span>
        <span className="sr-only">{sceneCopy.description}</span>
      </figcaption>
      {!mounted && (
        <button
          type="button"
          className="experience-control experience-retry"
          onClick={start}
        >
          {status === 'error' ? sceneCopy.retry : sceneCopy.enable}
        </button>
      )}
    </figure>
  );
}
