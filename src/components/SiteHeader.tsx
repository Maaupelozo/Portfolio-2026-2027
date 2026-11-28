import type { SectionId } from '../data/navigation';
import { profile } from '../data/profile';
import { getConfirmedHref } from '../data/links';
import { MagneticLink } from './MagneticLink';
import { avatarAssets } from '../data/scene';

export function SiteHeader({
  onNavigate,
  onHint,
  onHoverSound,
}: {
  onNavigate: (id: SectionId) => void;
  onHint: (message: string) => void;
  onHoverSound: () => void;
}) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a
          className="brand"
          href="#proyecto"
          aria-label={`${profile.name} · Ver mi trabajo`}
          onClick={(event) => {
            event.preventDefault();
            onNavigate('proyecto');
          }}
          onPointerEnter={() => onHint('Conocé lo que estoy construyendo.')}
          onPointerLeave={() => onHint('')}
          onFocus={() => onHint('Conocé lo que estoy construyendo.')}
          onBlur={() => onHint('')}
        >
          <span className="brand-symbol">
            <img src={avatarAssets.portrait} alt="" width="64" height="64" />
          </span>
          <span className="sr-only">{profile.name}</span>
        </a>
        <nav aria-label="Redes sociales">
          <ul className="navigation-list">
            {[
              {
                label: 'GitHub',
                href: getConfirmedHref(profile.contact.github),
                image: 'github',
              },
              {
                label: 'LinkedIn',
                href: getConfirmedHref(profile.contact.linkedin),
                image: 'linkedin',
              },
            ]
              .filter((item) => item.href)
              .map((item) => (
                <li key={item.label}>
                  <MagneticLink
                    href={item.href!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    hint={
                      item.label === 'GitHub'
                        ? 'Explorá mi código y mis proyectos.'
                        : 'Conectemos en LinkedIn.'
                    }
                    onHint={onHint}
                    onHoverSound={onHoverSound}
                  >
                    <img
                      src={`/images/${item.image}.webp`}
                      alt=""
                      width="48"
                      height="48"
                    />
                    <span className="nav-caption">{item.label}</span>
                  </MagneticLink>
                </li>
              ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
