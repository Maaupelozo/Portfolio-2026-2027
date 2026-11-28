import type { Project } from './types';

export const projects: readonly Project[] = [
  {
    id: 'punto-drinks',
    name: 'Punto Drinks',
    category: 'Control de stock y gestión comercial',
    problem:
      'Organizar el movimiento de productos y la información comercial del negocio.',
    description: { status: 'pending', value: null },
    features: {
      status: 'proposed',
      value: [
        'Productos',
        'Compras',
        'Proveedores',
        'Combos',
        'Ventas',
        'Gastos',
        'Panel',
        'Reportes',
      ],
    },
    technologies: {
      status: 'proposed',
      value: ['React', 'TypeScript', 'Supabase', 'Tailwind CSS'],
    },
    contribution: { status: 'pending', value: null },
    screenshots: {
      status: 'confirmed',
      value: [
        {
          src: '/images/punto-drinks-preview.png',
          alt: 'Pantalla de inicio de sesión de Punto Drinks.',
        },
      ],
    },
    demo: { status: 'confirmed', value: 'https://puntodrinkrcia.netlify.app/' },
    repository: { status: 'pending', value: null },
  },
];
