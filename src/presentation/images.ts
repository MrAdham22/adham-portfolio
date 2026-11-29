/**
 * Responsive image sources. Every screenshot `x.webp` (600w) has a `x-300.webp` twin, and the
 * portrait has a 400w twin, made by tools/optimize-images.mjs. The browser picks the right one.
 */
export function shotSrcset(src: string): string {
  return `${src.replace(/\.webp$/, '-300.webp')} 300w, ${src} 600w`;
}

export function portraitSrcset(src: string): string {
  return `${src.replace(/\.webp$/, '-400.webp')} 400w, ${src} 720w`;
}
