import type { ReactNode } from 'react';

interface ContentSectionProps {
  id: string;
  title: string;
  children: ReactNode;
  className?: string;
}

export function ContentSection({
  id,
  title,
  children,
  className = '',
}: ContentSectionProps) {
  return (
    <section
      className={`content-section ${className}`}
      id={id}
      aria-labelledby={`${id}-titulo`}
      tabIndex={-1}
    >
      <div className="section-heading">
        <h2 id={`${id}-titulo`}>{title}</h2>
      </div>
      {children}
    </section>
  );
}
