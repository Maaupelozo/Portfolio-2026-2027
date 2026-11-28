type ProbeCanvas = Pick<HTMLCanvasElement, 'getContext'>;

export function supportsWebGL2(createCanvas?: () => ProbeCanvas): boolean {
  if (!createCanvas && typeof document === 'undefined') return false;
  let context: WebGL2RenderingContext | null = null;

  try {
    const canvas = createCanvas ? createCanvas() : document.createElement('canvas');
    context = canvas.getContext('webgl2', { powerPreference: 'low-power' });
    return context !== null && !context.isContextLost();
  } catch {
    return false;
  } finally {
    try {
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      // The temporary context must never prevent the HTML fallback from rendering.
    }
  }
}
