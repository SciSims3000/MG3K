// The route is the canonical key for both the catalogue and the game page.
// Only checked assets appear here; missing art must not request a placeholder.
export const illustrations = Object.freeze({
  "juniper": {
    "path": "assets/games/juniper.webp",
    "width": 1260,
    "height": 540,
    "alt": "Students study a large Juniper Green grid with the numbers 1 to 20, each appearing once."
  },
  "pyramid": {
    "path": "assets/games/pyramid.webp",
    "width": 1260,
    "height": 540,
    "alt": "Students gather around a large sheet showing a four-row number-card pyramid, with every row adding to ten."
  },
  "nim": {
    "path": "assets/games/nim.webp",
    "width": 1260,
    "height": 540,
    "alt": "A student selects a counter from the middle of three separate three-counter piles on a large sheet."
  },
  "target24": {
    "path": "assets/games/target24.webp",
    "width": 1260,
    "height": 540,
    "alt": "Students discuss how to make 24 using the paper cards 3, 3, 8 and 8."
  },
  "lights": {
    "path": "assets/games/lights.webp",
    "width": 1260,
    "height": 540,
    "alt": "A student points to the centre of a highlighted plus shape on a large Lights Out grid."
  },
  "hex": {
    "path": "assets/games/hex.webp",
    "width": 1260,
    "height": 540,
    "alt": "Students play Hex on a three-by-three paper hexagon board, with one amber counter down and a teal counter about to be placed."
  },
  "chomp": {
    "path": "assets/games/chomp.webp",
    "width": 1260,
    "height": 540,
    "alt": "Students study a chocolate-bar grid on a large sheet with an X at the top left and the bottom-right bite shaded."
  },
  "euclid": {
    "path": "assets/games/euclid.webp",
    "width": 1260,
    "height": 540,
    "alt": "Students compare bars on a sheet to see how subtracting 15 from 24 leaves 9."
  },
  "boxes": {
    "path": "assets/games/boxes.webp",
    "width": 1260,
    "height": 540,
    "alt": "A student closes and initials a square on a large dot grid while classmates watch."
  },
  "hanoi": {
    "path": "assets/games/hanoi.webp",
    "width": 1260,
    "height": 540,
    "alt": "A student lifts a small coloured disc toward an empty peg while classmates watch."
  },
  "pegs": {
    "path": "assets/games/pegs.webp",
    "width": 1260,
    "height": 540,
    "alt": "A student points to a peg on a five-row triangular board with the top hole empty."
  },
  "dice": {
    "path": "assets/games/dice.webp",
    "width": 1260,
    "height": 540,
    "alt": "Students compare three differently numbered dice on a paper chart with a circular A-to-B-to-C-to-A advantage."
  },
  "sprouts": {
    "path": "assets/games/sprouts.webp",
    "width": 1260,
    "height": 540,
    "alt": "Students study a pencil curve connecting two dots on a large sheet, with a new dot drawn on the curve."
  },
  "strike": {
    "path": "assets/games/strike.webp",
    "width": 1260,
    "height": 540,
    "alt": "Students study a number line from 0 to 20 with 3 and 5 crossed out and 8 circled."
  }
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
