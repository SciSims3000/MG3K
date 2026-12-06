const SVG = 'http://www.w3.org/2000/svg';
const PALETTE = [
  ['#245a56', '#fff'], ['#f4d895', '#182f32'], ['#436679', '#fff'],
  ['#c8e1c8', '#182f32'], ['#793d53', '#fff'], ['#efd5bc', '#182f32'],
  ['#355967', '#fff'], ['#93cbb8', '#182f32'], ['#67527c', '#fff'],
  ['#f1da9f', '#182f32'], ['#24615b', '#fff'], ['#cad5ec', '#182f32'],
  ['#874b36', '#fff'], ['#d6e8bd', '#182f32'],
];
const FULL_TURN = 360;
const MOTION_MS = 2850;
const CENTRE = 180;

export function wheelEntries(catalogue) {
  const entries = new Map();
  for (const game of catalogue) {
    if (typeof game?.id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(game.id) ||
        typeof game.name !== 'string' || !game.name.trim() || entries.has(game.id)) continue;
    entries.set(game.id, game);
  }
  return [...entries.values()];
}

export function spinIndex(count, random = Math.random) {
  if (!count) return -1;
  return Math.floor(random() * count);
}

export function wheelDestination(rotation, index, count, fullSpins = 5) {
  const desired = (FULL_TURN - index * FULL_TURN / count) % FULL_TURN;
  const localAngle = rotation % FULL_TURN;
  return rotation + fullSpins * FULL_TURN + (desired - localAngle + FULL_TURN) % FULL_TURN;
}

function point(angle, radius) {
  const radians = (angle - 90) * Math.PI / 180;
  return [CENTRE + radius * Math.cos(radians), CENTRE + radius * Math.sin(radians)];
}

function svgElement(tag, attributes = {}) {
  const el = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  return el;
}

function drawWheel(container, entries) {
  const svg = svgElement('svg', { viewBox: '0 0 360 360', 'aria-hidden': 'true', focusable: 'false' });
  svg.append(svgElement('circle', { cx: CENTRE, cy: CENTRE, r: 174, class: 'wheel-rim' }));
  const disc = svgElement('g', { class: 'wheel-disc' });
  const sectors = entries.map((game, index) => {
    const width = FULL_TURN / entries.length;
    const angle = index * width;
    const radius = 163;
    const start = point(angle - width / 2, radius);
    const end = point(angle + width / 2, radius);
    const [fill, textFill] = PALETTE[index % PALETTE.length];
    const shape = entries.length === 1
      ? svgElement('circle', { cx: CENTRE, cy: CENTRE, r: radius, fill })
      : svgElement('path', {
          d: `M${CENTRE},${CENTRE} L${start.join(',')} A${radius},${radius} 0 ${width > 180 ? 1 : 0} 1 ${end.join(',')} Z`,
          fill, stroke: '#173437', 'stroke-width': '1.25',
        });
    const flip = angle > 180;
    const [x, y] = point(angle, 111);
    const label = svgElement('text', {
      x, y, fill: textFill, 'text-anchor': 'middle', 'dominant-baseline': 'central',
      transform: `rotate(${angle - 90 + (flip ? 180 : 0)},${x},${y})`,
      'font-size': game.name.length > 15 ? '9.5' : '12',
    });
    label.textContent = game.name;
    const group = svgElement('g', { class: 'wheel-sector' });
    group.append(shape, label);
    disc.append(group);
    return group;
  });
  svg.append(disc);
  const hub = svgElement('circle', { cx: CENTRE, cy: CENTRE, r: 48, class: 'wheel-hub' });
  const hubLabel = svgElement('text', {
    x: CENTRE, y: CENTRE, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'wheel-hub-label',
  });
  hubLabel.textContent = 'MG3K';
  svg.append(hub, hubLabel);
  svg.append(svgElement('path', { class: 'wheel-pointer', d: 'M 163 2 H 197 L 180 34 Z' }));
  container.append(svg);
  return { disc, sectors };
}

export function wireRandomWheel(host, catalogue, options = {}) {
  const entries = wheelEntries(catalogue);
  if (!host || !entries.length) return () => {};
  host.innerHTML = `
    <section class="random-wheel" aria-labelledby="random-wheel-title">
      <div class="wheel-copy">
        <p class="wheel-kicker">THE CLASSROOM GAME PICKER</p>
        <h2 id="random-wheel-title">Let the wheel decide.</h2>
        <p class="wheel-description"><span class="wheel-count"></span> games, one spin. Give every game an equal chance and see what comes up.</p>
        <div class="wheel-actions">
          <button type="button" class="wheel-spin">Spin the wheel</button>
          <a class="wheel-play" hidden></a>
        </div>
        <p class="wheel-result" role="status" aria-atomic="true"></p>
      </div>
      <div class="wheel-graphic"></div>
    </section>`;
  host.querySelector('.wheel-count').textContent = entries.length;
  const button = host.querySelector('.wheel-spin');
  const play = host.querySelector('.wheel-play');
  const result = host.querySelector('.wheel-result');
  const {disc, sectors} = drawWheel(host.querySelector('.wheel-graphic'), entries);
  let rotation = 0;
  let chosen = -1;
  let spin = 0;
  let timer = null;

  function reveal() {
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
    if (chosen < 0 || !host.isConnected) return;
    const game = entries[chosen];
    sectors[chosen].classList.add('is-selected');
    result.textContent = `Spin ${spin}: ${game.name}!`;
    play.setAttribute('href', `#${game.id}`);
    play.textContent = `Play ${game.name} →`;
    play.hidden = false;
    button.textContent = 'Spin again';
    button.removeAttribute('aria-disabled');
    chosen = -1;
  }

  function onTransitionEnd(event) {
    if (event.target === disc && event.propertyName === 'transform') reveal();
  }

  function start() {
    if (chosen >= 0) return;
    chosen = spinIndex(entries.length, options.random ?? Math.random);
    spin++;
    for (const sector of sectors) sector.classList.remove('is-selected');
    play.hidden = true;
    button.setAttribute('aria-disabled', 'true');
    button.textContent = 'Spinning…';
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    rotation = wheelDestination(rotation, chosen, entries.length, reduced ? 0 : 5);
    disc.style.transform = `rotate(${rotation}deg)`;
    if (reduced) reveal();
    else timer = window.setTimeout(reveal, MOTION_MS + 150);
  }

  button.addEventListener('click', start);
  disc.addEventListener('transitionend', onTransitionEnd);
  return () => {
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
    button.removeEventListener('click', start);
    disc.removeEventListener('transitionend', onTransitionEnd);
  };
}
