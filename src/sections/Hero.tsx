import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { profile } from '../data/profile';
import { siteCopy } from '../data/site';
import type { SceneStatus } from '../data/scene';
import { Experience } from '../experience/Experience';
import type { useHomeAudio } from '../audio/useHomeAudio';
import { MagneticLink } from '../components/MagneticLink';
import { avatarLooks } from '../data/scene';
import { getConfirmedHref } from '../data/links';

interface HeroProps {
  sound: ReturnType<typeof useHomeAudio>;
  look: number;
  lookChanges: number;
  hint: string;
  onHint: (message: string) => void;
  sceneStatus: SceneStatus;
  onChangeLook: () => void;
  onSceneStatus: (status: SceneStatus) => void;
  onMotionChange: (paused: boolean) => void;
  sceneActive: boolean;
}

const letterColors = ['#ffe484', '#ffaa79', '#b4fafa', '#ff787d', '#efb1ed'];

export function Hero({
  sound,
  look,
  lookChanges,
  hint,
  onHint,
  sceneStatus,
  onChangeLook,
  onSceneStatus,
  onMotionChange,
  sceneActive,
}: HeroProps) {
  const hero = useRef<HTMLElement>(null);
  const [greeting, setGreeting] = useState('');
  const whatsapp = getConfirmedHref(profile.contact.whatsapp)!;
  const resume = getConfirmedHref(profile.contact.resume, 'document');
  const [firstName, ...lastName] = profile.name.split(' ');
  const entered = sceneStatus !== 'checking' && sceneStatus !== 'loading';

  useEffect(() => {
    if (sceneStatus !== 'ready') return;
    setGreeting('¡Hola! Tocá la mascota y cambiá su look.');
    const timer = window.setTimeout(() => setGreeting(''), 2500);
    return () => window.clearTimeout(timer);
  }, [sceneStatus]);

  useEffect(() => {
    const element = hero.current;
    const home = element?.closest<HTMLElement>('.immersive-home');
    if (!element || !home) return;
    const letters = Array.from(element.querySelectorAll<HTMLElement>('.poster-letter'));
    let frame = 0;
    let scrollTimer = 0;
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = home.getBoundingClientRect();
        element.style.setProperty(
          '--pointer-x',
          `${((event.clientX - bounds.left) / bounds.width - 0.5) * -36}px`,
        );
        element.style.setProperty(
          '--pointer-y',
          `${((event.clientY - bounds.top) / bounds.height - 0.5) * -24}px`,
        );
        for (const letter of letters) {
          const rect = letter.getBoundingClientRect();
          letter.dataset.hot = String(
            event.clientX >= rect.left &&
              event.clientX <= rect.right &&
              event.clientY >= rect.top &&
              event.clientY <= rect.bottom,
          );
        }
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      element.style.setProperty('--pointer-x', '0px');
      element.style.setProperty('--pointer-y', '0px');
      letters.forEach((letter) => {
        letter.dataset.hot = 'false';
      });
    };
    const wheel = () => {
      if (sceneStatus !== 'ready' || !sceneActive) return;
      onHint('Todo está acá. Explorá los accesos.');
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => onHint(''), 1800);
    };
    home.addEventListener('pointermove', move);
    home.addEventListener('pointerleave', leave);
    home.addEventListener('wheel', wheel, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(scrollTimer);
      home.removeEventListener('pointermove', move);
      home.removeEventListener('pointerleave', leave);
      home.removeEventListener('wheel', wheel);
    };
  }, [onHint, sceneStatus, sceneActive]);

  const changeLook = () => {
    sound.pop();
    setGreeting('');
    onChangeLook();
  };
  const hintEvents = (message: string) => ({
    onPointerEnter: () => onHint(message),
    onPointerLeave: () => onHint(''),
    onFocus: () => onHint(message),
    onBlur: () => onHint(''),
  });

  return (
    <section
      className="immersive-hero"
      id="inicio"
      ref={hero}
      data-entered={entered}
      aria-labelledby="presentacion-titulo"
      tabIndex={-1}
    >
      <div className="home-ribbon" aria-hidden="true">
        <div className="home-ribbon-track">
          {[0, 1].map((group) => (
            <div className="home-ribbon-group" key={group}>
              {Array.from({ length: 8 }, (_, index) => (
                <span className="home-ribbon-item" key={index}>
                  {siteCopy.ribbon}
                  <i className="home-ribbon-dot" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <h1 className="poster-name" id="presentacion-titulo" aria-label={profile.name}>
        <span className="sr-only">{profile.name}</span>
        {[firstName, lastName.join(' ')].map((word, row) => (
          <span className="poster-line" key={word} aria-hidden="true">
            {word
              .toUpperCase()
              .split('')
              .map((letter, index) => (
                <span
                  className="poster-letter"
                  key={index}
                  style={
                    {
                      '--letter-color': letterColors[(index + row) % letterColors.length],
                    } as CSSProperties
                  }
                >
                  {letter}
                </span>
              ))}
          </span>
        ))}
      </h1>
      <div className="home-utility">
        <p className="home-role">{profile.role.value}</p>
        <a
          className="home-contact-action"
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          {...hintEvents('Una idea, un proyecto… hablemos.')}
        >
          HABLEMOS <span aria-hidden="true">↗</span>
        </a>
      </div>
      <div className="home-callout home-callout-project" aria-hidden="true">
        <svg viewBox="0 0 100 80" fill="none">
          <path d="M95 67C55 76 24 78 19 55L13 7M5 19L13 7L22 18" />
        </svg>
        <span>mirá mi trabajo acá</span>
      </div>
      <div className="home-callout home-callout-contact" aria-hidden="true">
        <span>sigamos en contacto</span>
        <svg viewBox="0 0 100 100" fill="none">
          <path d="M3 90C38 99 50 62 30 57C12 51 25 94 54 70C80 48 43 30 42 46C41 66 77 58 89 7M75 12L89 7L88 22" />
        </svg>
      </div>
      <div className="home-mascot-stage">
        <Experience
          appearance={look}
          styleRevision={lookChanges}
          dancing={sound.playing}
          onAppearanceChange={changeLook}
          onStatusChange={onSceneStatus}
          onMotionChange={onMotionChange}
          suspended={!sceneActive}
        />
      </div>
      <div
        className="mascot-speech"
        data-visible={Boolean(hint || greeting)}
        role="status"
      >
        {hint || greeting}
      </div>
      {lookChanges > 0 && (
        <div className="home-confetti" key={lookChanges} aria-hidden="true">
          {Array.from({ length: 28 }, (_, i) => {
            const angle = i * 2.39996;
            const radius = 75 + (i % 7) * 19;
            return (
              <i
                key={i}
                style={
                  {
                    '--burst-x': `${Math.cos(angle) * radius}px`,
                    '--burst-y': `${Math.sin(angle) * radius - 65}px`,
                    '--burst-turn': `${i * 83}deg`,
                    '--particle-color': letterColors[i % letterColors.length],
                  } as CSSProperties
                }
              />
            );
          })}
        </div>
      )}
      <div className="home-contact-dock">
        <MagneticLink
          className="home-contact-icon"
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contactarme por WhatsApp"
          hint="Escribime por WhatsApp."
          onHint={onHint}
          onHoverSound={sound.hover}
        >
          <img src="/images/love-letter.webp" alt="" width="64" height="64" />
        </MagneticLink>
        {resume && (
          <MagneticLink
            className="home-cv-icon"
            href={resume}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ver mi currículum (PDF)"
            hint="Conocé mi perfil y trayectoria profesional."
            onHint={onHint}
            onHoverSound={sound.hover}
          >
            <img src="/images/memo.webp" alt="" width="64" height="64" />
          </MagneticLink>
        )}
      </div>
      <button
        className="home-sound"
        type="button"
        aria-pressed={sound.playing}
        aria-label={sound.playing ? 'Apagar música' : 'Activar música'}
        {...hintEvents(
          sound.playing
            ? 'Podés apagar la música cuando quieras.'
            : 'Poné música y mirá cómo se mueve.',
        )}
        onClick={() => void sound.toggle()}
      >
        <img
          src={sound.playing ? '/images/Speaker.webp' : '/images/SpeakerMuted.webp'}
          alt=""
          width="56"
          height="56"
        />
      </button>
      <span className="sr-only" role="status">
        {sound.message}
      </span>
      <button
        className="mascot-appearance"
        type="button"
        onClick={changeLook}
        aria-label={`Cambiar look: ${avatarLooks[(look + 1) % avatarLooks.length].label}. ${lookChanges} cambios en esta visita.`}
        {...hintEvents('Tocá la mascota para probar otro look.')}
      >
        <span>{avatarLooks[look].label} · Cambiar look</span>
        <strong key={lookChanges} className="appearance-count">
          {lookChanges}
        </strong>
      </button>
      <p className="home-signature">MAURICIO PELOZO · PORTFOLIO</p>
    </section>
  );
}
