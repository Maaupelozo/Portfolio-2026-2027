export type SceneStatus =
  'checking' | 'loading' | 'ready' | 'disabled' | 'unavailable' | 'error';
export type SceneQuality = 'auto' | 'low' | 'high';
export type QualityLevel = Exclude<SceneQuality, 'auto'>;

export interface ScenePalette {
  background: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  line: string;
}

export const sceneSettings = {
  // Mauricio explicitly requested the animated experience even when Windows reduces motion.
  motionPreference: 'full' as 'full' | 'system',
  loadingTimeout: 12000,
  camera: {
    position: [0, 0.3, 7] as [number, number, number],
    target: [0, 0.25, 0] as [number, number, number],
    fov: 36,
  },
  quality: {
    low: { dpr: 1, shadows: false, antialias: false, segments: 12 },
    high: { dpr: 1.5, shadows: true, antialias: true, segments: 24 },
  },
};

export const avatarAssets = {
  portrait: '/images/avatar-referencia.png?v=exact-reference-1',
  hats: '/models/avatar-hats.glb?v=1',
};

export const avatarLooks = [
  { label: 'Original', hat: null, preview: '/images/look-none.png?v=1' },
  {
    label: 'Gorra con orejas',
    hat: 'hat-ears',
    preview: '/images/look-hat-ears.png?v=1',
  },
  {
    label: 'Pulpo rosa',
    hat: 'hat-octopus',
    preview: '/images/look-hat-octopus.png?v=1',
  },
  {
    label: 'Sombrero vaquero',
    hat: 'hat-cowboy',
    preview: '/images/look-hat-cowboy.png?v=1',
  },
] as const;

export const sceneCopy = {
  title: 'Mi compañero de ideas.',
  description:
    'Retrato de referencia con pelo corto y anteojos redondos negros, animado con profundidad delante del nombre de Mauricio. El botón Cambiar estilo cambia los colores de la portada.',
  placeholder: 'Hola, soy Mauricio.',
  statuses: {
    checking: 'Preparando el espacio…',
    loading: 'Cargando la escena 3D…',
    ready: 'Tocá la mascota y probá otro estilo.',
    disabled: 'Vista 2D. Todo el portfolio sigue disponible.',
    unavailable:
      'La escena 3D no está disponible en este navegador. Podés explorar todo el portfolio en 2D.',
    error: 'No se pudo mostrar la escena. Podés seguir en 2D o reintentar.',
  } satisfies Record<SceneStatus, string>,
  disable: 'Ver en 2D',
  enable: 'Activar 3D',
  retry: 'Reintentar 3D',
  readyStatic: 'Tu próxima idea empieza con una conversación.',
  pause: 'Pausar movimiento',
  resume: 'Reanudar movimiento',
  reducedMotion: 'Movimiento reducido',
  quality: 'Calidad',
  qualities: { auto: 'Automática', low: 'Ahorro', high: 'Detalle' },
};

export function resolveQuality(
  selection: SceneQuality,
  modestDevice: boolean,
): QualityLevel {
  return selection === 'auto' ? (modestDevice ? 'low' : 'high') : selection;
}
