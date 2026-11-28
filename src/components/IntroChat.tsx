import { useEffect, useRef, useState } from 'react';
import { profile } from '../data/profile';
import { siteCopy } from '../data/site';
import { technologies } from '../data/technologies';

// Each delay represents the time spent composing the next message.
export const introChatDelays = [850, 2000, 2600, 2100, 2600, 2200];

interface IntroChatProps {
  active: boolean;
}

export function IntroChat({ active }: IntroChatProps) {
  const [visible, setVisible] = useState(0);
  const container = useRef<HTMLDivElement>(null);
  const followMessages = useRef(true);
  const count = !active ? introChatDelays.length : visible;
  const complete = count >= introChatDelays.length;

  useEffect(() => {
    if (!active) {
      setVisible(0);
      followMessages.current = true;
    }
  }, [active]);

  useEffect(() => {
    if (!active || complete) return;
    const timer = window.setTimeout(
      () => setVisible((value) => value + 1),
      introChatDelays[count],
    );
    return () => window.clearTimeout(timer);
  }, [active, count, complete]);

  useEffect(() => {
    if (!active || !followMessages.current) return;
    // Only the chat pane scrolls; the work list and page stay in place.
    const pane = container.current;
    if (pane && window.matchMedia?.('(min-width: 561px)').matches) {
      pane.scrollTo?.({ top: pane.scrollHeight, behavior: 'instant' });
    }
  }, [active, count]);

  const messages = [
    <p className="intro-bubble">
      ¡Hola! Soy <strong>{profile.name}</strong> <span aria-hidden="true">👋</span>
    </p>,
    <p className="intro-bubble">{profile.bio.value ?? siteCopy.about.fallback}</p>,
    <p className="intro-bubble">
      {profile.headline.value} <span aria-hidden="true">🚀</span>
    </p>,
    <p className="intro-bubble">{siteCopy.about.note}</p>,
    <p className="intro-bubble">
      Cuando trabajo con alguien, me gusta escuchar, involucrarme y encontrar una
      respuesta concreta a lo que necesita.{' '}
      <strong>Mi objetivo es ser la solución, no solo una opción más.</strong>
    </p>,
    <div className="intro-bubble" id="tecnologias" tabIndex={-1}>
      <p>
        <span aria-hidden="true">📍</span> Resistencia, Chaco, Argentina
      </p>
      <p>
        <span aria-hidden="true">💻</span>{' '}
        {technologies
          .filter((item) => item.status === 'confirmed')
          .map((item) => item.name)
          .join(' · ')}
      </p>
      <p>
        <span aria-hidden="true">🤝</span> Abierto a proyectos freelance y a conectar con
        gente del mundo tech.
      </p>
    </div>,
  ];

  return (
    <div
      className="overview-introduction"
      ref={container}
      onScroll={() => {
        const pane = container.current;
        if (pane)
          followMessages.current =
            pane.scrollHeight - pane.clientHeight - pane.scrollTop < 60;
      }}
    >
      <div className="chat-controls">
        <span className="chat-sender">
          Mauricio <span aria-hidden="true">·</span>{' '}
          {complete ? 'Un poco sobre mí' : 'escribiendo…'}
        </span>
      </div>
      <section
        className="about-conversation"
        id="sobre-mi"
        aria-labelledby="sobre-mi-titulo"
        tabIndex={-1}
      >
        <h2 className="sr-only" id="sobre-mi-titulo">
          Un poco sobre mí
        </h2>
        <div
          className="intro-messages"
          role="log"
          aria-label="Presentación de Mauricio"
          aria-live={active ? 'polite' : 'off'}
          aria-relevant="additions text"
        >
          {messages.map((message, index) => (
            <div className="chat-message" key={index} hidden={index >= count}>
              {message}
            </div>
          ))}
          {active && !complete && (
            <div
              className="intro-bubble chat-typing"
              key={`typing-${count}`}
              aria-label="Mauricio está escribiendo"
            >
              <i />
              <i />
              <i />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
