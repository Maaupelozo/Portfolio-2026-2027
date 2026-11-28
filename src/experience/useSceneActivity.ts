import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

export function useMediaQuery(query: string, initial = false) {
  const [matches, setMatches] = useState(initial);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);

  return matches;
}

export function useSceneActivity(ref: RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const update = () => setPageVisible(document.visibilityState !== 'hidden');
    update();
    document.addEventListener('visibilitychange', update);
    const target = ref.current;
    const observer =
      typeof IntersectionObserver === 'function' && target
        ? new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
            rootMargin: '80px',
          })
        : null;
    if (target) observer?.observe(target);
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [ref]);

  return inView && pageVisible;
}
