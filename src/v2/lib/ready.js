// A picture that can be drawn without a stop: the browser takes it apart beside the page, not in the
// middle of a frame. Where that isn't possible it is the picture itself, as far prepared as it can be.
// What comes back can be drawn like an image; call close?.() on it once it has been used.
export async function ready(img) {
  try { return await createImageBitmap(await (await fetch(img.currentSrc || img.src)).blob()); } catch { await img.decode(); return img; }
}
