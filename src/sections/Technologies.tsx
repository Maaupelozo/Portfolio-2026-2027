import { ContentSection } from '../components/ContentSection';
import { siteCopy } from '../data/site';
import { technologies } from '../data/technologies';

export function Technologies() {
  const confirmedTechnologies = technologies.filter(
    (item) => item.status === 'confirmed',
  );
  return (
    <ContentSection id="tecnologias" title={siteCopy.technologies.title}>
      <p className="section-description muted">{siteCopy.technologies.description}</p>
      {confirmedTechnologies.length > 0 ? (
        <ul className="technology-list">
          {confirmedTechnologies.map((technology) => (
            <li key={technology.name}>{technology.name}</li>
          ))}
        </ul>
      ) : (
        <p className="empty-state">{siteCopy.technologies.empty}</p>
      )}
    </ContentSection>
  );
}
