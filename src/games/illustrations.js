// The route is the canonical key for both the catalogue and the game page.
// Only checked assets appear here; missing art must not request a placeholder.
export const illustrations = Object.freeze({
});

const escapeAttribute = value => value.replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);

export function gameIllustration(route, {thumbnail = false} = {}) {
  if (!Object.hasOwn(illustrations, route)) return '';
  const {path, width, height, alt} = illustrations[route];
  const image = `<img class="game-art-image" src="${escapeAttribute(path)}" width="${width}" height="${height}" alt="${thumbnail ? '' : escapeAttribute(alt)}" loading="lazy" decoding="async">`;
  if (thumbnail) return image; // The adjacent game name and summary label the card.
  return `<figure class="game-art">${image}<figcaption>Play it on paper</figcaption></figure>`;
}
