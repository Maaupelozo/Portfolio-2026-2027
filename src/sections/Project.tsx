import { ContentSection } from '../components/ContentSection';
import { getConfirmedHref } from '../data/links';
import { projects } from '../data/projects';
import { siteCopy } from '../data/site';

export function Project({ editorial = false }: { editorial?: boolean }) {
  const project = projects[0];
  if (!project) return null;
  const demo = getConfirmedHref(project.demo);
  const repository = getConfirmedHref(project.repository);
  const preview =
    project.screenshots.status === 'confirmed' ? project.screenshots.value[0] : undefined;
  if (editorial)
    return (
      <ContentSection id="proyecto" title="Mis trabajos" className="selected-works">
        <article className="work-entry" aria-labelledby="punto-drinks-titulo">
          <a
            className="work-direct-link"
            href={demo!}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="work-row-name" id="punto-drinks-titulo">
              {project.name}
            </span>
            <span className="work-row-category">{project.category}</span>
            <span className="work-row-action">Abrir Punto Drinks</span>
            {preview && (
              <span className="work-preview" aria-hidden="true">
                <img
                  src={preview.src}
                  alt=""
                  width="1347"
                  height="647"
                  loading="lazy"
                  decoding="async"
                />
              </span>
            )}
          </a>
        </article>
      </ContentSection>
    );
  return (
    <ContentSection id="proyecto" title={siteCopy.project.title}>
      <article className="project-layout" aria-labelledby="punto-drinks-titulo">
        {preview ? (
          <img
            className="project-screenshot"
            src={preview.src}
            alt={preview.alt}
            width="1347"
            height="647"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="project-cover" aria-hidden="true">
            <span className="project-wordmark">
              {project.name}
              <span>.</span>
            </span>
            <span className="project-cover-caption">{project.category}</span>
          </div>
        )}
        <div className="project-details">
          <h3 id="punto-drinks-titulo">{project.name}</h3>
          <p className="project-category muted">{project.category}</p>
          {project.description.status === 'confirmed' && (
            <p>{project.description.value}</p>
          )}
          <dl className="project-facts">
            <div>
              <dt>{siteCopy.project.problemLabel}</dt>
              <dd>{project.problem}</dd>
            </div>
            {project.contribution.status === 'confirmed' && (
              <div>
                <dt>{siteCopy.project.contributionLabel}</dt>
                <dd>{project.contribution.value}</dd>
              </div>
            )}
          </dl>
          {project.features.status === 'confirmed' && (
            <div className="project-features">
              <h4>{siteCopy.project.featuresLabel}</h4>
              <ul>
                {project.features.value.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
          )}
          {project.technologies.status === 'confirmed' && (
            <ul className="project-technologies" aria-label={siteCopy.technologies.title}>
              {project.technologies.value.map((technology) => (
                <li key={technology}>{technology}</li>
              ))}
            </ul>
          )}
          {demo || repository ? (
            <div className="project-actions">
              {demo && (
                <a className="button button-primary" href={demo}>
                  {siteCopy.project.demoLabel}
                </a>
              )}
              {repository && (
                <a className="button button-secondary" href={repository}>
                  {siteCopy.project.repositoryLabel}
                </a>
              )}
            </div>
          ) : (
            <p className="pending-note">{siteCopy.project.linksPending}</p>
          )}
        </div>
      </article>
    </ContentSection>
  );
}
