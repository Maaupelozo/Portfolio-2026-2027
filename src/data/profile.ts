import type { Profile } from './types';

export const profile: Profile = {
  name: 'Mauricio Pelozo',
  initials: 'MP',
  role: {
    status: 'confirmed',
    value: 'Desarrollador Frontend',
  },
  headline: {
    status: 'proposed',
    value:
      'Entre semana me encontrás programando, trabajando en proyectos o aprendiendo algo nuevo. Siempre hay una herramienta por probar o una forma mejor de resolver lo que estoy haciendo.',
  },
  bio: {
    status: 'proposed',
    value:
      'Soy desarrollador web frontend freelance,me gusta crear sitios y aplicaciones que se vean bien, funcionen bien y, sobre todo, le sirvan a alguienr.',
  },
  contact: {
    whatsapp: { status: 'confirmed', value: 'https://wa.me/5493624941613' },
    email: { status: 'pending', value: null },
    github: { status: 'confirmed', value: 'https://github.com/Maaupelozo' },
    linkedin: {
      status: 'confirmed',
      value: 'https://www.linkedin.com/in/mauricio-pelozo-71337528b/',
    },
    resume: { status: 'confirmed', value: '/documents/CV-Mauricio-Pelozo-Lezcano.pdf' },
  },
};
