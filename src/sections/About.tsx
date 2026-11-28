import { ContentSection } from '../components/ContentSection';
import { profile } from '../data/profile';
import { siteCopy } from '../data/site';

export function About({ conversational = false }: { conversational?: boolean }) {
  if (conversational)
    return (
      <ContentSection
        id="sobre-mi"
        title="Un poco sobre mí"
        className="about-conversation"
      >
        <div className="intro-messages">
          <p className="intro-bubble">
            ¡Hola! Soy <strong>{profile.name}</strong> <span aria-hidden="true">👋</span>
          </p>
          <p className="intro-bubble">{profile.bio.value ?? siteCopy.about.fallback}</p>
          <p className="intro-bubble">
            {profile.headline.value} <span aria-hidden="true">🚀</span>
          </p>
          <p className="intro-bubble">{siteCopy.about.note}</p>
        </div>
      </ContentSection>
    );
  return (
    <ContentSection id="sobre-mi" title={siteCopy.about.title} className="about-section">
      <div className="about-copy">
        <p className="section-lead">{profile.bio.value ?? siteCopy.about.fallback}</p>
        <p className="muted">{siteCopy.about.note}</p>
      </div>
    </ContentSection>
  );
}
