import { ContentSection } from '../components/ContentSection';
import { getConfirmedHref } from '../data/links';
import { profile } from '../data/profile';
import { siteCopy } from '../data/site';

export function Contact() {
  const links = [
    { label: 'Escribime por WhatsApp', href: getConfirmedHref(profile.contact.whatsapp) },
    {
      label: siteCopy.contact.emailLabel,
      href: getConfirmedHref(profile.contact.email, 'email'),
    },
    {
      label: siteCopy.contact.githubLabel,
      href: getConfirmedHref(profile.contact.github),
    },
    {
      label: siteCopy.contact.linkedinLabel,
      href: getConfirmedHref(profile.contact.linkedin),
    },
    {
      label: siteCopy.contact.resumeLabel,
      href: getConfirmedHref(profile.contact.resume, 'document'),
    },
  ].filter((link) => link.href !== null);
  return (
    <ContentSection
      id="contacto"
      title={siteCopy.contact.title}
      className="contact-section"
    >
      <p className="section-lead">{siteCopy.contact.description}</p>
      {links.length > 0 ? (
        <ul className="contact-links">
          {links.map((link) => (
            <li key={link.label}>
              <a className="text-link" href={link.href!}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="pending-note">{siteCopy.contact.empty}</p>
      )}
    </ContentSection>
  );
}
