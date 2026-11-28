import type { ContentField } from './types';

export type LinkKind = 'web' | 'email' | 'document';

export function getConfirmedHref(
  field: ContentField<string>,
  kind: LinkKind = 'web',
): string | null {
  if (field.status !== 'confirmed') return null;
  const value = field.value.trim();

  if (kind === 'email') {
    return /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(value) ? `mailto:${value}` : null;
  }
  if (kind === 'document' && /^\/(?!\/)/.test(value) && !/[\\\s]/.test(value)) {
    return value;
  }
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}
