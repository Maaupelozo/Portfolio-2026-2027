export const navigation = [
  { id: 'sobre-mi', label: 'Sobre mí' },
  { id: 'tecnologias', label: 'Tecnologías' },
  { id: 'proyecto', label: 'Proyecto' },
  { id: 'contacto', label: 'Contacto' },
] as const;

export type SectionId = (typeof navigation)[number]['id'];
