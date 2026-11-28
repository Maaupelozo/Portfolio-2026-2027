import { useCallback, useEffect, useRef, useState } from 'react';

export function useHomeAudio() {
  const music = useRef<HTMLAudioElement | null>(null);
  const effect = useRef<HTMLAudioElement | null>(null);
  const iconEffect = useRef<HTMLAudioElement | null>(null);
  const wantsSound = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState('');

  const toggle = useCallback(async () => {
    if (wantsSound.current) {
      wantsSound.current = false;
      music.current?.pause();
      effect.current?.pause();
      setPlaying(false);
      setMessage('Sonido apagado.');
      return;
    }
    if (!music.current) {
      music.current = new Audio('/audio/home-music.mp3');
      music.current.loop = true;
      music.current.volume = 0.18;
    }
    wantsSound.current = true;
    try {
      await music.current.play();
      if (!wantsSound.current || document.hidden) music.current.pause();
      else {
        setPlaying(true);
        setMessage('Música activada.');
      }
    } catch {
      wantsSound.current = false;
      music.current?.pause();
      setPlaying(false);
      setMessage('No se pudo reproducir el audio. Podés volver a intentarlo.');
    }
  }, []);

  const pop = useCallback(() => {
    if (!wantsSound.current || document.hidden) return;
    effect.current ??= new Audio('/audio/bubble-pop-avatar.mp3');
    effect.current.volume = 0.12;
    effect.current.currentTime = 0;
    void effect.current.play().catch(() => {});
  }, []);

  // Icon feedback is independent of the optional background music.
  const hover = useCallback(() => {
    if (document.hidden) return;
    iconEffect.current ??= new Audio('/audio/elastic.mp3');
    iconEffect.current.volume = 0.06;
    iconEffect.current.currentTime = 0;
    void iconEffect.current.play().catch(() => {});
  }, []);

  useEffect(() => {
    const visibility = () => {
      if (document.hidden) {
        music.current?.pause();
        effect.current?.pause();
        iconEffect.current?.pause();
        setPlaying(false);
      } else if (wantsSound.current && music.current) {
        void music.current
          .play()
          .then(() => {
            if (wantsSound.current && !document.hidden) setPlaying(true);
            else music.current?.pause();
          })
          .catch(() => {
            wantsSound.current = false;
            setPlaying(false);
          });
      }
    };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      wantsSound.current = false;
      music.current?.pause();
      effect.current?.pause();
      iconEffect.current?.pause();
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  return { playing, message, toggle, pop, hover };
}
