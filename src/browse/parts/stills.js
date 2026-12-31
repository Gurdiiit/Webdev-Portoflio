// The first picture of each small scene (made by tools/shoot-parts.cjs).
const files = import.meta.glob('./stills/*.webp', { query: '?url', import: 'default', eager: true });
export const still = (key, id) => files[`./stills/${key}-${id}.webp`];
