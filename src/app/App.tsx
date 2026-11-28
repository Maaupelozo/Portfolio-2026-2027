import { SiteHeader } from '../components/SiteHeader';
import { IntroChat } from '../components/IntroChat';
import { useHomeAudio } from '../audio/useHomeAudio';
import { profile } from '../data/profile';
import { siteCopy } from '../data/site';
import { About } from '../sections/About';
import { Contact } from '../sections/Contact';
import { Hero } from '../sections/Hero';
import { Project } from '../sections/Project';
import { Technologies } from '../sections/Technologies';
import { useCallback, useEffect, useRef, useState } from 'react';
import { navigation } from '../data/navigation';
import type { SectionId } from '../data/navigation';
import type { SceneStatus } from '../data/scene';
import { sceneSettings, avatarLooks } from '../data/scene';

export function App() {
  const sound = useHomeAudio();
  const [sceneStatus, setSceneStatus] = useState<SceneStatus>('checking');
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [chatSession, setChatSession] = useState(0);
  const [look, setLook] = useState(0);
  const [lookChanges, setLookChanges] = useState(0);
  const [hint, setHint] = useState('');
  const [motionPaused, setMotionPaused] = useState(true);
  const dialog = useRef<HTMLDialogElement>(null);
  const panelTitle = useRef<HTMLHeadingElement>(null);
  const flat = ['disabled', 'unavailable', 'error'].includes(sceneStatus);
  const changeLook = useCallback(() => {
    setLook((value) => (value + 1) % avatarLooks.length);
    setLookChanges((value) => value + 1);
  }, []);
  const openSection = useCallback(
    (id: SectionId) => {
      setHint('');
      setActiveSection(id);
      const url = new URL(window.location.href);
      url.hash = id;
      window.history.replaceState(null, '', url);
      if (flat) {
        document.getElementById(id)?.scrollIntoView?.({ block: 'start' });
        document.getElementById(id)?.focus({ preventScroll: true });
      } else if (dialog.current && !dialog.current.open) {
        setChatSession((value) => value + 1);
        dialog.current.showModal();
        panelTitle.current?.focus({ preventScroll: true });
        if (id === 'tecnologias' || id === 'contacto') {
          document.getElementById(id)?.scrollIntoView?.({ block: 'nearest' });
          document.getElementById(id)?.focus({ preventScroll: true });
        }
      } else if (dialog.current?.open) {
        document.getElementById(id)?.scrollIntoView?.({ block: 'nearest' });
        document.getElementById(id)?.focus({ preventScroll: true });
      }
    },
    [flat],
  );

  useEffect(() => {
    const navigate = () => {
      const id = window.location.hash.slice(1);
      if (navigation.some((item) => item.id === id)) openSection(id as SectionId);
      else {
        setActiveSection(null);
        if (dialog.current?.open) dialog.current.close();
      }
    };
    navigate();
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, [openSection]);

  useEffect(() => {
    if (!flat && (activeSection === 'tecnologias' || activeSection === 'contacto')) {
      document.getElementById(activeSection)?.scrollIntoView?.({ block: 'nearest' });
      document.getElementById(activeSection)?.focus({ preventScroll: true });
    }
  }, [activeSection, flat]);

  const content = [
    { id: 'sobre-mi', element: <About /> },
    { id: 'tecnologias', element: <Technologies /> },
    { id: 'proyecto', element: <Project /> },
    { id: 'contacto', element: <Contact /> },
  ].map((item) => <div key={item.id}>{item.element}</div>);

  const closePanel = () => {
    setActiveSection(null);
    const url = new URL(window.location.href);
    if (navigation.some((item) => url.hash === `#${item.id}`)) {
      url.hash = '';
      window.history.replaceState(null, '', url);
    }
  };

  return (
    <div
      className="portfolio-experience"
      data-look={look}
      data-motion={motionPaused ? 'paused' : 'running'}
      data-scene={sceneStatus}
      data-motion-preference={sceneSettings.motionPreference}
    >
      <a className="skip-link" href="#contenido">
        {siteCopy.skipLink}
      </a>
      <main id="contenido" tabIndex={-1}>
        <div className="immersive-home">
          <SiteHeader
            onNavigate={openSection}
            onHint={setHint}
            onHoverSound={sound.hover}
          />
          <Hero
            sound={sound}
            look={look}
            lookChanges={lookChanges}
            hint={hint}
            onHint={setHint}
            sceneStatus={sceneStatus}
            onChangeLook={changeLook}
            onSceneStatus={setSceneStatus}
            onMotionChange={setMotionPaused}
            sceneActive={!activeSection || flat}
          />
        </div>
        {flat ? (
          <div className="container flat-content">{content}</div>
        ) : (
          <dialog
            className="portfolio-panel work-overview-panel"
            ref={dialog}
            aria-labelledby="panel-titulo"
            onClose={closePanel}
            onClick={(event) => {
              if (event.target === event.currentTarget) dialog.current?.close();
            }}
          >
            <h2 className="sr-only" id="panel-titulo" tabIndex={-1} ref={panelTitle}>
              Mauricio Pelozo: presentación y trabajos
            </h2>
            <button
              type="button"
              className="panel-close"
              onClick={() => dialog.current?.close()}
            >
              <span className="sr-only">{siteCopy.closePanel}</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="m3 3 10 10M13 3 3 13" />
              </svg>
            </button>
            <div className="overview-columns" data-active-section={activeSection}>
              <IntroChat key={chatSession} active={activeSection !== null} />
              <div className="overview-work">
                <Project editorial />
              </div>
            </div>
          </dialog>
        )}
      </main>
      {flat && (
        <footer className="container site-footer">
          <p>
            {profile.name}
            <span className="footer-separator" aria-hidden="true">
              {' '}
              /{' '}
            </span>
            <span>{siteCopy.footer}</span>
          </p>
          <a className="text-link" href="#inicio">
            {siteCopy.homeLabel}
          </a>
        </footer>
      )}
    </div>
  );
}
