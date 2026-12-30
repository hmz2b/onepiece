/* Pose Chérie : la main. Trois vraies mains, des ongles qui se posent un par un, une lumière qui suit.
   Les photos sont pose-<modèle>-t1 à -t3.webp (main entière), -s (réduite), -n (ongles sans reflet), -r (reflets), -o (un ongle à plat). */
(() => {
  const root = document.documentElement;
  const motion = root.classList.contains('motion');
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

  /* Pour chaque main et chaque forme, de l'index au pouce, en % du carré :
     base de l'ongle (x, y), direction de la pointe (x, y), longueur, largeur. */
  const NAILS = {
    '1ewss': [[61.09, 39.72, 0.563, 0.827, 14.87, 9.49], [60.75, 59.24, 0.645, 0.764, 16.03, 9.79], [57.34, 73.23, 0.728, 0.686, 15.76, 9.29], [50.41, 82.79, 0.806, 0.592, 13.66, 7.87], [65.36, 15.53, -0.702, -0.712, 15.51, 5.39]],
    '1ewsa': [[61.09, 39.72, 0.563, 0.827, 18.08, 9.48], [60.75, 59.24, 0.645, 0.764, 19.5, 9.79], [57.34, 73.23, 0.728, 0.686, 19.17, 9.29], [50.41, 82.79, 0.806, 0.592, 16.6, 7.87], [65.36, 15.52, -0.702, -0.712, 18.89, 5.38]],
    '1ewma': [[61.09, 39.72, 0.563, 0.827, 19.93, 9.49], [60.77, 59.22, 0.645, 0.764, 21.49, 9.83], [57.33, 73.24, 0.728, 0.686, 21.1, 9.32], [50.41, 82.79, 0.806, 0.592, 18.29, 7.87], [65.35, 15.53, -0.702, -0.712, 20.82, 5.46]],
    '1ewso': [[61.08, 39.72, 0.563, 0.827, 15.95, 9.5], [60.75, 59.24, 0.645, 0.764, 17.2, 9.79], [57.34, 73.23, 0.728, 0.686, 16.91, 9.29], [50.41, 82.79, 0.806, 0.592, 14.66, 7.87], [65.35, 15.53, -0.702, -0.712, 16.63, 5.47]],
    '1ewxs': [[61.09, 39.72, 0.563, 0.827, 13.98, 9.49], [60.75, 59.24, 0.645, 0.764, 15.07, 9.79], [57.34, 73.23, 0.728, 0.686, 14.8, 9.29], [50.41, 82.79, 0.806, 0.592, 12.84, 7.87], [65.36, 15.53, -0.702, -0.712, 14.6, 5.39]],
    '2ewss': [[61.02, 38.19, 0.533, 0.846, 14.38, 9.07], [61.07, 59.31, 0.639, 0.769, 16.01, 9.76], [57.24, 73.47, 0.733, 0.68, 15.91, 9.06], [49.92, 82.59, 0.784, 0.621, 13.47, 7.54], [65.84, 15.58, -0.699, -0.715, 14.44, 4.36]],
    '2ewsa': [[61.02, 38.19, 0.533, 0.846, 17.47, 9.07], [61.07, 59.31, 0.639, 0.769, 19.46, 9.76], [57.24, 73.47, 0.733, 0.68, 19.35, 9.06], [49.92, 82.59, 0.784, 0.621, 16.38, 7.54], [65.84, 15.58, -0.699, -0.715, 17.55, 4.37]],
    '2ewma': [[61.02, 38.19, 0.533, 0.846, 19.24, 9.07], [61.07, 59.31, 0.639, 0.769, 21.45, 9.76], [57.24, 73.47, 0.733, 0.68, 21.33, 9.06], [49.92, 82.59, 0.784, 0.621, 18.06, 7.54], [65.85, 15.57, -0.699, -0.715, 19.32, 4.43]],
    '2ewso': [[61.02, 38.19, 0.533, 0.846, 15.42, 9.07], [61.07, 59.31, 0.639, 0.769, 17.17, 9.76], [57.24, 73.47, 0.733, 0.68, 17.05, 9.06], [49.92, 82.59, 0.784, 0.621, 14.46, 7.54], [65.86, 15.56, -0.699, -0.715, 15.46, 4.41]],
    '2ewxs': [[61.02, 38.19, 0.533, 0.846, 13.5, 9.07], [61.07, 59.31, 0.639, 0.769, 15.02, 9.76], [57.24, 73.47, 0.733, 0.68, 14.95, 9.06], [49.92, 82.59, 0.784, 0.621, 12.66, 7.54], [65.84, 15.58, -0.699, -0.715, 13.53, 4.36]],
    '3ewss': [[61.26, 39.74, 0.555, 0.832, 14.52, 9.32], [61.31, 59.47, 0.635, 0.773, 15.59, 9.89], [56.79, 73.22, 0.749, 0.662, 15.61, 9.73], [49.77, 83.2, 0.822, 0.569, 13.85, 8.03], [65.28, 15.75, -0.68, -0.734, 15.28, 6.48]],
    '3ewsa': [[61.26, 39.74, 0.555, 0.832, 17.63, 9.32], [61.31, 59.47, 0.635, 0.773, 18.95, 9.89], [56.79, 73.22, 0.749, 0.662, 18.99, 9.73], [49.77, 83.2, 0.822, 0.569, 16.82, 8.03], [65.28, 15.76, -0.68, -0.734, 18.59, 6.47]],
    '3ewma': [[61.26, 39.74, 0.555, 0.832, 19.44, 9.32], [61.31, 59.47, 0.635, 0.773, 20.89, 9.89], [56.78, 73.23, 0.749, 0.662, 20.92, 9.76], [49.77, 83.2, 0.822, 0.569, 18.52, 8.03], [65.26, 15.77, -0.68, -0.734, 20.46, 6.5]],
    '3ewso': [[61.26, 39.74, 0.555, 0.832, 15.57, 9.32], [61.31, 59.47, 0.635, 0.773, 16.72, 9.89], [56.79, 73.22, 0.749, 0.662, 16.76, 9.73], [49.77, 83.2, 0.822, 0.569, 14.86, 8.03], [65.28, 15.75, -0.68, -0.734, 16.39, 6.48]],
    '3ewxs': [[61.26, 39.74, 0.555, 0.832, 13.64, 9.32], [61.31, 59.47, 0.635, 0.773, 14.63, 9.89], [56.79, 73.22, 0.749, 0.662, 14.66, 9.73], [49.77, 83.2, 0.822, 0.569, 13.01, 8.03], [65.28, 15.75, -0.68, -0.734, 14.35, 6.48]],
  };
  // Le cœur de la main, au centre des bulles : x, y, rayon, en part du carré.
  const HEART = [0.631, 0.478, 0.353];
  const clamp = (value) => Math.min(1, Math.max(0, value));
  const mix = (a, b, t) => a + (b - a) * t;
  const out = (t) => 1 - (1 - t) ** 4;
  const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

  /* Adresses : Shopify garde le nom du fichier, seul le suffixe change. */
  const sample = $('[data-pose]')?.getAttribute('src') || '';
  const address = (ref, suffix) => sample.replace(/pose-[\w-]+\.(jpg|webp)/, `pose-${ref}${suffix}`);
  const file = (ref, tone = Pose.tone) => address(ref, `-t${tone}.webp`);
  const cache = new Map();
  const load = (src) => {
    if (!cache.has(src)) {
      const image = new Image();
      image.src = src;
      cache.set(src, image.decode().then(() => image, (error) => { cache.delete(src); throw error; }));
      if (cache.size > 90) cache.delete(cache.keys().next().value);
    }
    return cache.get(src);
  };
  /* La main entière est indispensable ; sans ses calques, elle s'affiche sans lumière mobile. */
  const kit = async (ref, tone) => {
    const [hand, nails, gloss] = await Promise.all([load(file(ref, tone)), ...['n', 'r'].map((part) => load(address(ref, `-t${tone}-${part}.webp`)).catch(() => null))]);
    return { ref, tone, hand, nails: gloss && nails, gloss, shape: NAILS[tone + ref.slice(0, 4)] };
  };

  /* ---------- Lumière commune : pointeur, inclinaison, défilement ---------- */
  const light = { x: 0, y: 0, toX: 0, toY: 0, pointer: [0, 0], tilt: [0, 0] };
  const live = new Set();
  let ticking = false;
  const tick = (now) => {
    ticking = false;
    light.x += (light.toX - light.x) * 0.12; light.y += (light.toY - light.y) * 0.12;
    const moving = Math.abs(light.toX - light.x) + Math.abs(light.toY - light.y) > 0.0001;
    let more = false;
    live.forEach((hand) => {
      if (!hand.el.isConnected) { live.delete(hand); hand.end(); return; }
      if (hand.busy || (moving && hand.seen)) { hand.paint(now); more = true; }
    });
    if (more) wakeUp();
  };
  const wakeUp = () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } };
  const aimLight = () => {
    light.toX = light.pointer[0] + light.tilt[0];
    light.toY = light.pointer[1] + light.tilt[1] + ((scrollY / innerHeight) % 2 > 1 ? 2 - (scrollY / innerHeight) % 2 : (scrollY / innerHeight) % 2) * 0.028 - 0.014;
    wakeUp();
  };

  /* ---------- Une main ---------- */
  const hands = new WeakMap();
  const watch = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    const hand = hands.get(target);
    if (!hand) return;
    hand.seen = isIntersecting;
    if (isIntersecting) hand.start();
  }), { rootMargin: '200px' });

  class Hand {
    constructor(el) {
      this.el = el;
      this.box = el.parentElement;
      this.rings = new Map();
      this.queue = Promise.resolve();
      this.canvas = document.createElement('canvas');
      this.canvas.className = 'hand__live';
      this.canvas.setAttribute('aria-hidden', 'true');
      this.ink = this.canvas.getContext('2d');
      this.sheet = document.createElement('canvas');
      this.flats = [];
      this.resize = new ResizeObserver(() => { this.measure(); this.paint(); });
      hands.set(el, this);
      live.add(this);
      watch.observe(el);
    }
    get image() { return $('img:last-of-type', this.el); }
    // Première image dessinée : la photo de la page laisse la place à la scène.
    start() {
      this.ready ??= (async () => {
        const ref = this.image?.dataset.pose;
        if (!ref) return;
        this.now = await kit(ref, Pose.tone);
        this.el.after(this.canvas);
        this.resize.observe(this.box);
        this.measure(); this.paint();
        this.el.classList.add('is-live');
      })().catch(() => {});
      return this.ready;
    }
    end() { this.resize.disconnect(); watch.unobserve(this.el); }
    measure() {
      const { el, box, canvas } = this;
      this.w = box.clientWidth; this.h = box.clientHeight;
      this.side = el.offsetWidth;
      this.left = el.offsetLeft; this.top = el.offsetTop;
      const dense = Math.min(2, devicePixelRatio || 1, Math.max(1, 1400 / Math.max(1, this.side)));
      const [w, h] = [Math.round(this.w * dense), Math.round(this.h * dense)];
      this.dense = dense;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const s = Math.min(1200, Math.round(this.side * dense));
      if (this.sheet.width !== s) { this.sheet.width = s; this.sheet.height = s; }
    }
    // Les ongles seuls, avec leur reflet déplacé par la lumière.
    polish(set) {
      const { sheet } = this; const s = sheet.width; const ink = sheet.getContext('2d');
      ink.globalCompositeOperation = 'source-over';
      if (s) ink.clearRect(0, 0, s, s);
      if (!set.nails || !s) return null;
      const sweep = this.glint ? (1 - out(clamp((performance.now() - this.glint) / 1100))) * -0.09 : 0;
      ink.drawImage(set.nails, 0, 0, s, s);
      ink.globalCompositeOperation = 'source-atop';
      ink.drawImage(set.gloss, (light.x + sweep) * s, (light.y + sweep) * s, s, s);
      return sheet;
    }
    // La main et ses ongles, prêts à dessiner d'un coup tant que la lumière ne bouge pas.
    flat(set) {
      const s = this.sheet.width;
      const sweep = this.glint ? performance.now() : 0;
      const key = `${set.tone}${set.ref} ${s} ${light.x.toFixed(4)} ${light.y.toFixed(4)} ${sweep}`;
      const kept = this.flats.find((item) => item.key === key);
      if (kept) return kept.canvas;
      // Deux feuilles suffisent : la main portée et celle qui arrive.
      const item = this.flats.find((other) => other.set === set) || (this.flats.length < 2 ? null : this.flats.find((other) => other.set !== this.now && other.set !== this.move?.set) || this.flats[0]) || { canvas: document.createElement('canvas') };
      if (!this.flats.includes(item)) this.flats.push(item);
      item.set = set; item.key = key;
      const { canvas } = item;
      if (canvas.width !== s) { canvas.width = s; canvas.height = s; }
      const ink = canvas.getContext('2d');
      ink.clearRect(0, 0, s, s);
      ink.drawImage(set.hand, 0, 0, s, s);
      const nails = this.polish(set);
      if (nails) ink.drawImage(nails, 0, 0);
      return canvas;
    }
    draw(set, [x, y, side], rings = true) {
      const { ink } = this;
      if (!this.sheet.width) return;
      ink.drawImage(this.flat(set), x, y, side, side);
      if (rings) this.rings.forEach((ring) => {
        const image = ring.images?.[set.tone];
        if (!image) return;
        const t = ring.since ? out(clamp((performance.now() - ring.since) / 460)) : 1;
        const [ax, ay] = ring.way;
        ink.globalAlpha = clamp(t * 2);
        ink.drawImage(image, x + ax * (1 - t) * side * 0.07, y + ay * (1 - t) * side * 0.07, side, side);
        ink.globalAlpha = 1;
      });
    }
    // Bande qui avance de la base vers la pointe du doigt.
    band([bx, by, ux, uy, l, w], p, [x, y, side]) {
      const { ink } = this; const k = side / 100; const half = w * 0.66;
      const far = mix(-l * 0.12, l * 1.45, p);
      const at = (t, s) => [x + (bx + ux * t - uy * s) * k, y + (by + uy * t + ux * s) * k];
      ink.beginPath();
      ink.moveTo(...at(-l * 0.16, -half)); ink.lineTo(...at(far - w * 0.4, -half));
      ink.quadraticCurveTo(...at(far + w * 0.4, 0), ...at(far - w * 0.4, half));
      ink.lineTo(...at(-l * 0.16, half)); ink.closePath();
    }
    // Les nouveaux ongles remplacent les anciens, doigt par doigt (p : 0 à 1).
    cover(set, parts, frame) {
      const { ink } = this;
      const both = this.now.shape.map((nail, index) => (nail[4] > set.shape[index][4] ? nail : set.shape[index]));
      parts.forEach((p, index) => {
        if (p <= 0) return;
        ink.save();
        this.band(both[index], p, frame); ink.clip();
        ink.clearRect(0, 0, this.w, this.h);
        // « lighter » : le bord de la bande se raccorde sans laisser de trait.
        ink.globalCompositeOperation = 'lighter';
        this.draw(set, frame, false);
        ink.restore();
      });
    }
    frame() { return [this.left + (this.shiftX || 0), this.top + (this.shiftY || 0), this.side * (this.zoom || 1)]; }
    ground() {
      let node = this.box;
      while (node && /^(rgba\(0, 0, 0, 0\)|transparent)$/.test(getComputedStyle(node).backgroundColor)) node = node.parentElement;
      return node ? getComputedStyle(node).backgroundColor : '#fff';
    }
    get busy() {
      const now = performance.now();
      if (this.glint && now - this.glint > 1200) this.glint = 0;
      let rings = false;
      this.rings.forEach((ring) => { if (ring.since && now - ring.since < 560) rings = true; });
      return Boolean(this.move || this.glint || rings);
    }
    paint(now = performance.now()) {
      const { ink, move } = this;
      if (!this.now || !this.w) return;
      ink.setTransform(this.dense, 0, 0, this.dense, 0, 0);
      ink.imageSmoothingQuality = 'high';
      ink.clearRect(0, 0, this.w, this.h);
      const frame = this.frame();
      this.draw(this.now, frame);
      if (this.over) this.cover(this.over.set, this.over.parts, frame);
      if (!move) return;
      if (move.land) this.cover(move.set, move.land.map((time) => clamp((now - time) / 170)), frame);
      else this.bubble(move, now, frame);
      if (now >= move.end) this.settle();
    }
    // La bulle quitte son coin avec l'autre main dedans, prend sa place, puis s'ouvre.
    bubble({ set, from, start, ground }, now, [x, y, side]) {
      const { ink } = this; const time = Math.max(0, now - start);
      const p = inOut(clamp(time / 620));
      const size = mix(from.r / HEART[2], side, p);
      const cx = mix(from.x, x + HEART[0] * side, p); const cy = mix(from.y, y + HEART[1] * side, p);
      const open = clamp((time - 560) / 400);
      const far = Math.hypot(Math.max(cx, this.w - cx), Math.max(cy, this.h - cy)) + 10;
      ink.save();
      ink.beginPath(); ink.arc(cx, cy, mix(HEART[2] * size, far, open * open * (3 - 2 * open)), 0, 7); ink.clip();
      ink.fillStyle = ground; ink.fillRect(0, 0, this.w, this.h);
      ink.fillStyle = `rgba(255, 255, 255, ${0.62 * (1 - clamp((time - 200) / 420))})`; ink.fillRect(0, 0, this.w, this.h);
      this.draw(set, [cx - HEART[0] * size, cy - HEART[1] * size, size]);
      ink.restore();
    }
    settle() {
      const { move } = this;
      if (!move) return;
      this.move = null;
      this.now = move.set;
      move.sprites?.forEach((node) => node.remove());
      this.mirror(move.set, move.alt);
      this.paint();
      move.done();
    }
    // La photo sous la scène suit : elle porte le texte alternatif et sert de secours.
    mirror(set, alt) {
      const { image } = this;
      if (!image) return;
      $$('img', this.el).forEach((other) => { if (other !== image) other.remove(); });
      image.dataset.pose = set.ref;
      if (alt !== undefined) image.alt = alt || '';
      dress(image);
    }
    run(move) { return new Promise((done) => { this.move = { ...move, done }; wakeUp(); if (document.hidden) this.settle(); }); }

    /* Cinq ongles partent de leur place dans le menu et se posent sur les doigts. */
    async wear(set, alt, from) {
      this.flat(set);
      const [x, y, side] = this.frame(); const k = side / 100;
      const root = this.el.closest('.picker, .match, .wheel, .versus__stage, product-info') || this.box;
      const edge = root.getBoundingClientRect(); const own = this.box.getBoundingClientRect();
      const [ox, oy] = [own.left - edge.left - root.clientLeft, own.top - edge.top - root.clientTop];
      const nails = this.polish(set);
      const start = performance.now() + 16; const land = []; const sprites = [];
      const order = [1, 2, 3, 4, 0]; const time = 600;
      set.shape.forEach((nail, index) => {
        const [bx, by, ux, uy, l, w] = nail;
        const [wide, tall] = [w * 1.4 * k, l * 1.16 * k];
        const delay = order[index] * 80;
        land[index] = start + delay + time - 70;
        if (!nails) return;
        const angle = Math.atan2(ux, -uy);
        const node = document.createElement('canvas');
        const dense = this.dense; node.width = Math.ceil(wide * dense); node.height = Math.ceil(tall * dense);
        const pen = node.getContext('2d');
        const middle = [(bx + ux * l / 2) * k, (by + uy * l / 2) * k];
        pen.scale(dense, dense); pen.translate(wide / 2, tall / 2); pen.rotate(-angle); pen.translate(-middle[0], -middle[1]);
        alone(pen, nail, k);
        pen.drawImage(nails, 0, 0, side, side);
        node.className = 'hand__fly';
        node.style.width = `${wide}px`; node.style.height = `${tall}px`;
        root.append(node); sprites.push(node);
        const goal = [ox + x + middle[0], oy + y + middle[1]];
        const first = from
          ? [from.left + from.width / 2 - edge.left - root.clientLeft, from.top + from.height / 2 - edge.top - root.clientTop]
          : [goal[0] + ux * side * 0.26 + side * 0.08, goal[1] + uy * side * 0.26];
        const grow = from ? from.height / tall * 0.98 : 1.4;
        const bend = from ? [mix(first[0], goal[0], 0.35) + (index - 2) * 18, Math.min(first[1], goal[1]) - 60] : [mix(first[0], goal[0], 0.4), mix(first[1], goal[1], 0.4)];
        const turn = from ? 0 : angle + (index % 2 ? 0.5 : -0.5);
        const steps = Array.from({ length: 17 }, (_, step) => {
          const u = step / 16; const q = 1 - (1 - u) ** 2.4;
          const point = [0, 1].map((axis) => (1 - q) ** 2 * first[axis] + 2 * q * (1 - q) * bend[axis] + q * q * goal[axis]);
          return { opacity: Math.min(1, u * 10), transform: `translate(${point[0] - wide / 2}px, ${point[1] - tall / 2}px) rotate(${mix(turn, angle, inOut(q))}rad) scale(${mix(grow, 1, q) * (1 + 0.22 * Math.sin(Math.PI * u))})` };
        });
        node.animate(steps, { duration: time, delay, fill: 'both' });
        // Une pression, puis l'ongle fait partie de la main.
        setTimeout(() => node.remove(), delay + time + 60);
      });
      await this.run({ set, alt, land, sprites, end: Math.max(...land) + 260 });
    }
  }
  // Découpe un seul ongle : les voisins, tout proches, restent dehors.
  function alone(pen, [bx, by, ux, uy, l, w], k) {
    pen.save();
    pen.translate((bx + ux * l / 2) * k, (by + uy * l / 2) * k); pen.rotate(Math.atan2(ux, -uy));
    pen.beginPath(); pen.roundRect(-w * 0.56 * k, -l * 0.55 * k, w * 1.12 * k, l * 1.1 * k, w * 0.3 * k);
    pen.restore();
    pen.clip();
  }
  const handOf = (el) => hands.get(el) || new Hand(el);

  // La couleur du modèle gagne tout le bloc.
  const wash = (el, ref) => { const box = el.closest('[data-shade]'); if (box) box.dataset.shade = ref; };
  // Les bulles montrent les autres mains avec les mêmes ongles.
  const bubbles = (el, ref) => $$('.tones', el.closest('.picker, .show, .match, .versus') || el.parentElement).forEach((group) => $$('[data-tone] i', group).forEach((node) => { node.style.backgroundImage = `url("${address(ref, `-t${node.parentElement.dataset.tone}-s.webp`)}")`; }));

  const Pose = window.Pose = {
    tone: 2,
    warm(ref) { kit(ref, Pose.tone).catch(() => {}); },
    address,

    /* Pose un modèle sur la main. Un nouvel appel attend la fin du geste en cours et remplace les suivants. */
    async press(el, ref, alt, source) {
      const hand = handOf(el);
      const wish = hand.wish = { ref, alt };
      await hand.start();
      const set = await kit(ref, Pose.tone).catch(() => null);
      if (hand.wish !== wish || !hand.now || !set) return;
      if (hand.move) { hand.settle(); await null; if (hand.wish !== wish) return; }
      if (hand.now.ref === ref && hand.now.tone === set.tone) { hand.mirror(set, alt); wash(el, ref); bubbles(el, ref); return; }
      wash(el, ref);
      if (!motion || document.hidden || !hand.seen || !set.shape || !hand.now.shape || hand.now.tone !== set.tone) {
        hand.now = set; hand.mirror(set, alt); hand.paint(); bubbles(el, ref); return;
      }
      const rect = source?.isConnected ? source.getBoundingClientRect() : null;
      await hand.wear(set, alt, rect?.height ? rect : null);
      bubbles(el, hand.now.ref);
    },

    /* À l'arrivée, la lumière passe sur les ongles. */
    greet(el) {
      if (!motion || !el) return;
      const hand = handOf(el);
      hand.start().then(() => { hand.glint = performance.now(); wakeUp(); });
    },

    /* Un ongle part du bouton et rejoint le panier. */
    fly(form) {
      const scope = form.closest('.picker, .match, .wheel, .card, product-info');
      const ref = scope?.dataset.photo || $('[data-pose]', scope || form)?.dataset.pose;
      const target = $('[data-cart-count]')?.parentElement;
      if (!motion || !ref || !target || document.hidden) return null;
      const from = ($('[type="submit"]', form) || form).getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const node = document.createElement('div');
      node.className = 'flight';
      const image = new Image();
      image.src = address(ref, '-o.webp'); image.alt = '';
      node.append(image);
      const top = form.closest('dialog[open]') || document.body;
      top.append(node);
      const start = [from.left + from.width / 2 - 28, from.top - 50];
      const end = [to.left + to.width / 2 - 28, to.top - 26];
      const middle = [start[0] + (end[0] - start[0]) * 0.45, Math.min(start[1], end[1] + 120) - 60];
      const at = ([x, y], rest) => `translate(${x}px, ${y}px) ${rest}`;
      const flight = node.animate([
        { transform: at(start, 'scale(0.4)'), opacity: 0 },
        { transform: at([start[0], start[1] - 24], 'scale(1.15)'), opacity: 1, offset: 0.25 },
        { transform: at(middle, 'rotate(140deg) scale(0.95)'), opacity: 1, offset: 0.62 },
        { transform: at(end, 'rotate(360deg) scale(0.2)'), opacity: 0.6 },
      ], { duration: 640, easing: 'cubic-bezier(0.45, 0, 0.3, 1)' });
      const done = () => {
        node.remove();
        target.animate([{ transform: 'none' }, { transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 300, easing: EASE });
      };
      // Le panier s'ouvre même si le navigateur tarde à dessiner.
      return Promise.race([flight.finished, new Promise((end) => { setTimeout(end, 900); })]).then(done, done);
    },

    /* Un texte qui change glisse à sa place. */
    roll(nodes) {
      if (!motion) return;
      nodes.forEach((node, index) => node.animate([{ opacity: 0, transform: 'translateY(70%)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: index * 50, easing: EASE, fill: 'backwards' }));
    },
  };

  /* ---------- Changer de main ---------- */
  const KEY = 'pose-main';
  // La même photo, sur la main choisie.
  function dress(image) {
    const { pose } = image.dataset;
    const swap = (text) => { const next = text.replace(/-t[1-3](?=[.-])/g, `-t${Pose.tone}`); return pose ? next.replace(/pose-ew[a-z]+-\d+[a-z]?(?=-t)/g, `pose-${pose}`) : next; };
    const [src, srcset] = [image.getAttribute('src'), image.getAttribute('srcset')];
    if (srcset && swap(srcset) !== srcset) image.setAttribute('srcset', swap(srcset));
    if (src && swap(src) !== src) image.src = swap(src);
  }
  const TONAL = '[data-pose], [data-tonal]';
  const paintTones = () => $$('[data-tone]').forEach((button) => button.setAttribute('aria-pressed', String(Number(button.dataset.tone) === Pose.tone)));
  // La main quittée prend, dans chaque groupe, la place de celle qu'on a choisie.
  const trade = (before, after) => $$('.tones').forEach((group) => {
    const [a, b] = [before, after].map((tone) => $(`[data-tone="${tone}"]`, group));
    if (a && b) [a.style.order, b.style.order] = [b.style.order || b.dataset.tone, a.style.order || a.dataset.tone];
  });
  const change = async (el, tone, button) => {
    const hand = handOf(el);
    await hand.start();
    if (!hand.now) return;
    if (hand.move) { hand.settle(); await null; }
    const ref = hand.wish?.ref || hand.now.ref; const alt = hand.wish?.alt;
    const set = await kit(ref, tone).catch(() => null);
    if (!set || Pose.tone !== tone) return;
    await hand.fitRings();
    if (!motion || document.hidden || !hand.seen) { hand.now = set; hand.mirror(set, alt); hand.paint(); return; }
    const own = hand.box.getBoundingClientRect(); const spot = button?.getBoundingClientRect();
    // Un bouton hors de la scène : la bulle entre par le bord le plus proche.
    const from = spot?.width
      ? { x: Math.min(hand.w, Math.max(0, spot.left - own.left + spot.width / 2)), y: Math.min(hand.h, Math.max(0, spot.top - own.top + spot.width / 2)), r: spot.width / 2 }
      : { x: 40, y: 40, r: 30 };
    hand.flat(set);
    const start = performance.now() + 16;
    await hand.run({ set, alt, from, start, ground: hand.ground(), end: start + 970 });
  };
  const setTone = (tone, live, button) => {
    const before = Pose.tone;
    Pose.tone = tone;
    if (!live) trade(before, tone);
    $$(TONAL).forEach((image) => { if (!image.closest('[data-stage], [data-hand]') || !live) dress(image); });
    if (live) {
      const group = button.closest('.tones');
      // Le bouton choisi a son double dans chaque scène : c'est de là que part la bulle.
      const spots = new Map($$('[data-stage], [data-hand]').map((el) => {
        const scope = el.closest('.picker, .show, .match, .versus');
        const twin = scope?.contains(button) || !scope ? button : $(`.tones [data-tone="${tone}"]`, scope);
        return [el, twin && twin.getBoundingClientRect()];
      }));
      spots.forEach((rect, el) => { if (hands.has(el)) change(el, tone, rect && { getBoundingClientRect: () => rect }); else dress($('img', el)); });
      trade(before, tone);
      const old = group && $(`[data-tone="${before}"]`, group);
      paintTones();
      if (old) {
        old.focus({ preventScroll: true });
        if (motion) $('i', old).animate([{ scale: 0, opacity: 0 }, { scale: 0, opacity: 0, offset: 0.62 }, { scale: 1, opacity: 1 }], { duration: 1050, easing: EASE });
      }
    } else paintTones();
    document.dispatchEvent(new CustomEvent('pose:tone'));
  };
  const enableTones = (scope) => $$('[data-tones]', scope).forEach((node) => { node.hidden = false; });
  let saved = 2;
  try { saved = Number(localStorage.getItem(KEY)) || 2; } catch { /* stockage bloqué */ }
  if (sample) {
    enableTones(document);
    if ([1, 3].includes(saved)) setTone(saved);
    document.addEventListener('click', (event) => {
      const button = event.target.closest('[data-tone]');
      if (!button || Number(button.dataset.tone) === Pose.tone) return;
      try { localStorage.setItem(KEY, button.dataset.tone); } catch { /* stockage bloqué */ }
      setTone(Number(button.dataset.tone), true, button);
    });
  }

  /* ---------- Bijoux : posés sur la main, au même cadrage que les photos ---------- */
  const TRAY = 'pose-bagues';
  const RINGS = { anneau: [-0.8, 0.3], duo: [0.5, 0.87], jonc: [0.66, 0.75], phalange: [0.8, 0.6] };
  let worn = { metal: 'or', list: [] };
  try { worn = { ...worn, ...JSON.parse(localStorage.getItem(TRAY)) }; } catch { /* stockage bloqué */ }
  Hand.prototype.fitRings = async function fitRings(fresh) {
    if (!this.jewelry) return;
    [...this.rings.keys()].forEach((name) => { if (!worn.list.includes(name)) this.rings.delete(name); });
    await Promise.all(worn.list.filter((name) => RINGS[name]).map(async (name) => {
      const { metal } = worn; const { tone } = Pose;
      const ring = this.rings.get(name) || { way: RINGS[name], images: {} };
      if (ring.metal !== metal) { ring.images = {}; ring.metal = metal; }
      if (ring.images[tone]) { this.rings.set(name, ring); return; }
      const image = await load(address(`j-${name}-${metal}`, `-t${tone}.webp`)).catch(() => null);
      if (!image || !worn.list.includes(name) || worn.metal !== metal) return;
      ring.images[tone] = image;
      if (motion && (fresh === name || fresh === true)) ring.since = performance.now();
      this.rings.set(name, ring);
    }));
    this.paint(); wakeUp();
  };
  const trays = new Set();
  const enableJewels = (box) => {
    const scope = box.closest('.picker') || box;
    const el = $('.hand', scope);
    if (!sample || !el || !box.hidden) return;
    const hand = handOf(el);
    hand.jewelry = true;
    const draw = (fresh) => {
      box.dataset.metal = worn.metal;
      $$('[data-metal]', box).forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.metal === worn.metal)));
      $$('[data-jewel]', scope).forEach((button) => button.setAttribute('aria-pressed', String(worn.list.includes(button.dataset.jewel))));
      hand.fitRings(fresh);
    };
    box.hidden = false;
    $$('[data-jewel-tab]', scope).forEach((button) => { button.hidden = false; });
    scope.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-metal], button[data-jewel]');
      if (!button) return;
      const { metal, jewel } = button.dataset;
      if (metal) worn.metal = metal;
      if (jewel) worn.list = worn.list.includes(jewel) ? worn.list.filter((name) => name !== jewel) : [...worn.list, jewel];
      try { localStorage.setItem(TRAY, JSON.stringify(worn)); } catch { /* stockage bloqué */ }
      trays.forEach((paint) => paint(metal ? true : jewel));
    });
    const paint = (fresh) => { if (box.isConnected) draw(fresh); else trays.delete(paint); };
    trays.add(paint);
    draw();
  };
  // Les autres mains gardent les bagues choisies, sans proposer d'en changer.
  const keepRings = (el) => {
    const hand = handOf(el);
    if (hand.jewelry || !el.hasAttribute('data-worn')) return;
    hand.jewelry = true;
    const paint = (fresh) => { if (el.isConnected) hand.fitRings(fresh); else trays.delete(paint); };
    trays.add(paint);
    paint();
  };
  // Les doigts du choix ont la peau de la main affichée.
  const skin = (scope) => $$('.jewel i', scope).forEach((node) => { node.style.backgroundImage = node.style.backgroundImage.replace(/-t\d(?=\.webp)/g, `-t${Pose.tone}`); });
  document.addEventListener('pose:tone', () => skin(document));
  if (Pose.tone !== 2) skin(document);
  $$('[data-jewels]').forEach(enableJewels);
  $$('[data-stage], [data-hand]').forEach((el) => { if ($('[data-pose]', el)) keepRings(el); });

  /* ---------- Contenu ajouté après coup (panier, filtres, recherche) ---------- */
  new MutationObserver((records) => {
    let tones = false;
    records.forEach(({ addedNodes }) => addedNodes.forEach((node) => {
      if (node.nodeType !== 1 || node.closest('.hand')) return;
      if (Pose.tone !== 2) (node.matches(TONAL) ? [node] : $$(TONAL, node)).forEach((image) => dress(image));
      $$('[data-stage], [data-hand]', node).forEach((el) => { if ($('[data-pose]', el)) keepRings(el); });
      if (Pose.tone !== 2) skin(node);
      if (sample && (node.matches('[data-tones]') || $('[data-tones]', node))) { enableTones(node.parentElement || node); $$('.tones', node).forEach((group) => { const [a, b] = [2, Pose.tone].map((tone) => $(`[data-tone="${tone}"]`, group)); if (a && b && a !== b) [a.style.order, b.style.order] = [Pose.tone, 2]; }); tones = true; }
      $$('[data-jewels]', node).forEach(enableJewels);
    }));
    if (tones) paintTones();
  }).observe(document.body, { childList: true, subtree: true });

  /* ---------- Fiche courte, commune à la roue et au comparateur ---------- */
  const describe = (scope, input) => {
    const { name, facts, price, url, variant, available, photo: ref } = input.dataset;
    const put = (key, value) => { const node = $(`[data-${key}]`, scope); if (node && node.textContent !== value) node.textContent = value; };
    put('name', name);
    put('facts', facts ? facts[0].toUpperCase() + facts.slice(1) : '');
    put('price', price);
    $('[data-link]', scope).href = url;
    scope.dataset.photo = ref;
    const buy = $('[data-buy]', scope);
    if (!buy) return;
    $('[data-variant-input]', scope).value = variant;
    buy.disabled = !variant || available === 'false';
    buy.textContent = variant && available === 'false' ? buy.dataset.tOut : buy.dataset.tAdd;
    const error = $('[data-error]', scope);
    error.hidden = true;
  };

  /* ---------- Roue de nuancier ---------- */
  if (!customElements.get('nail-wheel')) customElements.define('nail-wheel', class extends HTMLElement {
    connectedCallback() {
      if (this.items) return;
      this.items = $$('.wheel__ring li', this);
      if (!this.items.length) return;
      this.inputs = this.items.map((item) => $('input', item));
      this.step = 360 / this.items.length;
      this.hand = $('[data-hand]', this);
      this.stage = $('[data-wheel]', this);
      this.disc = $('.wheel__disc', this);
      this.index = Math.max(0, this.inputs.findIndex((input) => input.checked));
      this.posed = $('img', this.hand).dataset.pose;
      this.angle = this.goal = -this.index * this.step;
      this.speed = 0;
      this.spread = motion ? 0 : 1;
      this.panel = $('.wheel__panel', this);
      this.tell(this.index);
      this.draw();
      this.addEventListener('change', (event) => { const next = this.inputs.indexOf(event.target); if (next >= 0) this.turnTo(next); });
      this.addEventListener('click', (event) => {
        const turn = event.target.closest('[data-turn]');
        if (turn) this.turnTo(Math.round(-this.goal / this.step) + Number(turn.dataset.turn), true);
      });
      this.grab();
      if (!motion) return;
      const open = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        open.disconnect();
        this.opening = performance.now();
        this.run();
      }, { threshold: 0.3 });
      open.observe(this.stage);
    }
    tell(place) {
      describe(this.panel, this.inputs[place]);
      this.dataset.photo = this.inputs[place].dataset.photo;
    }
    /* Une place dans la liste, ou un cran de plus ou de moins (steps). */
    turnTo(place, steps) {
      if (steps) this.goal = -place * this.step;
      else {
        const gap = ((-place * this.step - this.goal) % 360 + 540) % 360 - 180;
        this.goal += gap;
      }
      if (!motion) { this.angle = this.goal; this.draw(); this.land(); return; }
      this.run();
    }
    grab() {
      let last = null; let moved = 0; let trail = [];
      const at = (event) => {
        const box = this.disc.getBoundingClientRect();
        return Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180 / Math.PI;
      };
      this.stage.addEventListener('pointerdown', (event) => {
        if (event.button) return;
        last = at(event); moved = 0; trail = [];
      });
      this.stage.addEventListener('pointermove', (event) => {
        if (last === null) return;
        const now = at(event);
        const delta = ((now - last) % 360 + 540) % 360 - 180;
        last = now;
        moved += Math.abs(delta);
        if (moved < 1.2) return;
        if (!this.held) { this.held = true; this.stage.setPointerCapture(event.pointerId); this.classList.add('is-held'); }
        this.angle += delta; this.goal = this.angle; this.speed = 0;
        trail.push([event.timeStamp, this.angle]);
        trail = trail.filter(([time]) => event.timeStamp - time < 100);
        this.draw();
      });
      const drop = (event) => {
        last = null;
        if (!this.held) return;
        this.held = false;
        this.classList.remove('is-held');
        const [first] = trail; const end = trail.at(-1);
        const rate = trail.length > 1 && event.timeStamp - end[0] < 80 ? (end[1] - first[1]) / Math.max(8, end[0] - first[0]) * 1000 : 0;
        this.speed = motion ? Math.max(-900, Math.min(900, rate)) : 0;
        this.goal = Math.round((this.angle + this.speed * 0.38) / this.step) * this.step;
        if (motion) this.run(); else { this.angle = this.goal; this.draw(); this.land(); }
      };
      this.stage.addEventListener('pointerup', drop);
      this.stage.addEventListener('pointercancel', drop);
      // Le relâché d'un tour de roue n'est pas un choix.
      this.stage.addEventListener('click', (event) => { if (moved >= 1.2) { event.preventDefault(); event.stopPropagation(); moved = 0; } }, true);
    }
    run() {
      if (this.running) return;
      this.running = true;
      let before = performance.now();
      const frame = (time) => {
        const lapse = Math.min(0.034, Math.max(0.001, (time - before) / 1000));
        before = time;
        if (this.opening) {
          const t = Math.min(1, Math.max(0, (time - this.opening) / 1500));
          this.spread = 1 - (1 - t) ** 4;
          if (t === 1) this.opening = 0;
        }
        if (!this.held) {
          // Ressort sans rebond, plus souple quand la roue est loin du cran.
          this.speed += ((this.goal - this.angle) * 42 - this.speed * 12.5) * lapse;
          this.angle += this.speed * lapse;
        }
        const rest = Math.abs(this.goal - this.angle) < 0.05 && Math.abs(this.speed) < 0.5;
        if (rest && !this.held) { this.angle = this.goal; this.speed = 0; }
        this.draw();
        if (!this.held && Math.abs(this.goal - this.angle) < this.step * 0.35) this.land();
        if ((!rest || this.opening) && !this.held) requestAnimationFrame(frame); else this.running = false;
      };
      requestAnimationFrame(frame);
    }
    draw() {
      const count = this.items.length;
      const size = this.disc.clientWidth;
      const front = ((Math.round(-this.angle / this.step) % count) + count) % count;
      this.items.forEach((item, place) => {
        const turn = ((place * this.step + this.angle) % 360 + 540) % 360 - 180;
        const near = Math.max(0, 1 - Math.abs(turn) / (this.step * 1.4));
        const rise = near * near * (3 - 2 * near);
        item.style.transform = `rotate(${(turn * this.spread).toFixed(3)}deg) translateY(${(-size * (0.418 + rise * 0.028)).toFixed(1)}px) scale(${(1 + rise * 0.34).toFixed(3)})`;
        item.style.zIndex = place === front ? 2 : 1;
      });
      if (front !== this.index) {
        this.index = front;
        this.tell(front);
      }
    }
    land() {
      const count = this.items.length;
      const place = ((Math.round(-this.goal / this.step) % count) + count) % count;
      const input = this.inputs[place];
      input.checked = true;
      if (this.posed === input.dataset.photo) return;
      this.posed = input.dataset.photo;
      Pose.press(this.hand, this.posed, input.dataset.name);
    }
  });

  /* ---------- Comparateur : la ligne suit l'axe des doigts ---------- */
  const LEAN = 0.42;
  if (!customElements.get('nail-compare')) customElements.define('nail-compare', class extends HTMLElement {
    connectedCallback() {
      if (this.stage) return;
      this.stage = $('[data-stage-compare]', this);
      this.range = $('[data-split]', this);
      this.top = $('.versus__top', this);
      this.line = $('.versus__line', this);
      this.knob = $('.versus__knob', this);
      this.range.addEventListener('input', () => { this.sweep = null; this.split(Number(this.range.value)); });
      $$('[data-side]', this).forEach((side) => {
        const hand = $(`[data-hand="${side.dataset.side}"]`, this);
        const current = $('input:checked', side) || $('input', side);
        if (!current) return;
        current.checked = true;
        describe(side, current);
        if ($('img', hand).dataset.pose !== current.dataset.photo) Pose.press(hand, current.dataset.photo, current.dataset.name);
        side.addEventListener('change', (event) => {
          describe(side, event.target);
          this.reveal(side.dataset.side);
          Pose.press(hand, event.target.dataset.photo, event.target.dataset.name);
        });
        const list = $('.versus__nails', side);
        const item = current.closest('li');
        list.scrollLeft = item.offsetLeft - list.clientWidth / 2 + item.offsetWidth / 2;
      });
      this.drag();
      this.split(Number(this.range.value));
      if (!motion) return;
      this.split(100);
      const show = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        show.disconnect();
        this.glide(100, Number(this.range.value), 1500);
      }, { threshold: 0.5 });
      show.observe(this.stage);
    }
    split(value) {
      this.value = value;
      const middle = value * 1.42 - 21;
      const high = middle - 50 * LEAN; const low = middle + 50 * LEAN;
      this.top.style.clipPath = `polygon(-60% 0, ${high}% 0, ${low}% 100%, -60% 100%)`;
      this.line.style.transform = `translateX(${middle / 100 * this.stage.clientWidth}px) rotate(${-Math.atan(LEAN)}rad)`;
      // La poignée reste dans la photo.
      const x = Math.min(94, Math.max(6, middle + 16 * LEAN));
      this.knob.style.transform = `translate(${x / 100 * this.stage.clientWidth}px, ${0.66 * this.stage.clientWidth}px) translate(-50%, -50%)`;
    }
    glide(from, to, time) {
      const token = this.sweep = {};
      const start = performance.now();
      const frame = (now) => {
        if (this.sweep !== token) return;
        const t = Math.min(1, Math.max(0, (now - start) / time));
        this.split(from + (to - from) * (1 - (1 - t) ** 4));
        if (t < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }
    /* On choisit un modèle presque caché : la ligne lui fait de la place. */
    reveal(side) {
      const shown = side === 'a' ? this.value : 100 - this.value;
      if (shown > 38) return;
      const next = side === 'a' ? 55 : 39;
      this.range.value = next;
      if (motion) this.glide(this.value, next, 700); else this.split(next);
    }
    drag() {
      let held = false; let start = null;
      const follow = (event) => {
        const box = this.stage.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width * 100;
        const y = (event.clientY - box.top) / box.height * 100;
        const value = Math.min(100, Math.max(0, (x - (y - 50) * LEAN + 21) / 1.42));
        this.range.value = value;
        this.split(value);
      };
      this.stage.addEventListener('pointerdown', (event) => {
        if (event.button || event.target.closest('[data-tones]')) return;
        this.sweep = null;
        start = [event.clientX, event.clientY];
        // À la souris, la ligne vient tout de suite ; au doigt, on attend de savoir si la page défile.
        if (event.pointerType === 'mouse') { event.preventDefault(); this.range.focus({ preventScroll: true }); held = true; this.stage.setPointerCapture(event.pointerId); follow(event); }
      });
      this.stage.addEventListener('pointermove', (event) => {
        if (!start) return;
        if (!held && Math.abs(event.clientX - start[0]) > 5) { held = true; this.stage.setPointerCapture(event.pointerId); }
        if (held) follow(event);
      });
      const drop = (event) => { if (start && !held && event.type === 'pointerup') follow(event); held = false; start = null; };
      this.stage.addEventListener('pointerup', drop);
      this.stage.addEventListener('pointercancel', drop);
    }
  });
  addEventListener('resize', () => {
    $$('nail-wheel').forEach((node) => node.disc && node.draw());
    $$('nail-compare').forEach((node) => node.split(node.value));
  });

  /* ---------- Essayage en grand, depuis la fiche ---------- */
  const shot = () => $('.gallery__item--hand');
  // La photo de la fiche grandit jusqu'à l'essayage, puis reprend sa place.
  const morph = (from, to, change) => {
    if (!motion || !document.startViewTransition || !from || !to) { change(); return Promise.resolve(); }
    from.style.viewTransitionName = 'pose';
    const move = document.startViewTransition(() => {
      from.style.viewTransitionName = '';
      to.style.viewTransitionName = 'pose';
      change();
    });
    return move.finished.catch(() => {}).then(() => { to.style.viewTransitionName = ''; });
  };
  const leave = (box) => {
    if (!box.open) return;
    const page = shot();
    morph($('.picker__stage', box), page, () => box.close()).then(() => { if (page?.isConnected) page.style.viewTransitionName = 'pose'; });
  };
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const opener = event.target.closest('[data-try-open]');
    if (opener) {
      const box = $('[data-tryon]', opener.closest('product-info'));
      $('[data-gallery]', opener.closest('product-info')).scrollLeft = 0;
      const stage = $('.picker__stage', box);
      $$('img[loading]', stage).forEach((image) => { image.loading = 'eager'; });
      handOf($('.hand', stage)).start();
      morph(shot(), stage, () => box.showModal()).then(() => Pose.greet($('.hand', stage)));
      return;
    }
    const close = event.target.closest('[data-try-close]');
    if (close) { leave(close.closest('dialog')); return; }
    // La bulle « Bijoux » remplace l'éventail par les bagues, et revient.
    // Même modèle : la fiche est déjà la bonne, on referme.
    const link = event.target.closest('[data-try-link]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (new URL(link.href).pathname === location.pathname) { event.preventDefault(); event.stopPropagation(); leave(link.closest('dialog')); }
  }, true);

  /* D'une carte à sa fiche : la photo garde sa place à l'écran. */
  const main = shot();
  if (main) { main.style.viewTransitionName = 'pose'; Pose.greet($('.hand', main)); }
  document.addEventListener('click', (event) => {
    const link = event.target.closest('.card__title a, .picker [data-link]:not([data-try-link]), .match [data-link]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (shot()) shot().style.viewTransitionName = '';
    const media = $('.card__media, .picker__stage, .match__stage', link.closest('.card, .picker, .match'));
    if (media) media.style.viewTransitionName = 'pose';
  });
  addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    $$('.card__media, .picker__stage, .match__stage').forEach((node) => { node.style.viewTransitionName = ''; });
    if (shot()) shot().style.viewTransitionName = 'pose';
  });

  if (!motion) return;

  /* ---------- Arrivées ---------- */
  const seen = new IntersectionObserver((entries) => {
    const targets = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
    // Dans une rangée qui défile, toutes les cartes arrivent ensemble.
    const list = new Set(targets.flatMap((target) => { const track = target.closest('[data-track]'); return track ? $$('.rise', track) : [target]; }));
    [...list].forEach((target, index) => {
      seen.unobserve(target);
      if (target.matches('[data-tray]')) { target.classList.remove('is-waiting'); return; }
      if (target.matches('.h2')) { words(target); return; }
      target.style.setProperty('--wait', `${Math.min(index, 6) * 80}ms`);
      target.classList.add('is-in');
      setTimeout(() => { target.classList.remove('rise', 'is-in'); target.style.removeProperty('--wait'); }, 1700);
    });
  }, { rootMargin: '99999px 0px -8% 0px' });
  const split = (node) => {
    if (node.childElementCount) return [];
    const parts = node.textContent.trim().split(/\s+/);
    node.replaceChildren(...parts.flatMap((part, index) => {
      const outer = document.createElement('span');
      const inner = document.createElement('span');
      outer.className = 'words';
      inner.textContent = part;
      outer.append(inner);
      return index ? [' ', outer] : [outer];
    }));
    return $$('.words > span', node);
  };
  function words(node) {
    node.style.visibility = '';
    split(node).forEach((word, index) => word.animate([{ transform: 'translateY(115%) rotate(4deg)' }, { transform: 'none' }], { duration: 900, delay: index * 55, easing: EASE, fill: 'backwards' }));
  }
  const below = (node) => node.getBoundingClientRect().top > innerHeight * 0.92;
  $$('main .h2').filter(below).forEach((node) => { node.style.visibility = 'hidden'; seen.observe(node); });
  $$('main .card, main .cat, .box__list > div, .guide__steps li, .accordion').filter(below).forEach((node) => { node.classList.add('rise'); seen.observe(node); });
  $$('[data-tray]').filter(below).forEach((node) => { node.classList.add('is-waiting'); seen.observe(node); });
  // Un lien du clavier ne doit jamais arriver sur un élément encore caché.
  document.addEventListener('focusin', (event) => { if (event.target.matches(':focus-visible')) event.target.closest('.rise')?.classList.remove('rise'); });

  $$('.picker .swatches li').forEach((node, index) => node.animate([{ opacity: 0, transform: 'translateY(-28px) rotate(-6deg)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 250 + index * 24, easing: EASE, fill: 'backwards' }));

  /* ---------- Lumière : pointeur, inclinaison, défilement ---------- */
  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    light.pointer = [(0.5 - event.clientX / innerWidth) * 0.034, (0.5 - event.clientY / innerHeight) * 0.034];
    aimLight();
  }, { passive: true });
  addEventListener('scroll', aimLight, { passive: true });
  // Sur iPhone, l'inclinaison demande une autorisation : on ne la demande pas, le défilement suffit.
  if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission && matchMedia('(pointer: coarse)').matches) {
    addEventListener('deviceorientation', (event) => {
      if (event.gamma === null) return;
      light.tilt = [mix(-0.02, 0.02, clamp(event.gamma / 90 + 0.5)), mix(-0.02, 0.02, clamp(event.beta / 120))];
      aimLight();
    }, { passive: true });
  }

  /* ---------- Défilement ---------- */
  const smooth = (value) => { const t = clamp(value); return t * t * (3 - 2 * t); };

  const drifts = $$('[data-drift]').map((row) => ({ row, way: Number(row.dataset.drift), box: row.parentElement }));
  const drift = () => drifts.forEach(({ row, way, box }) => {
    const rect = box.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;
    const extra = row.scrollWidth - innerWidth;
    if (extra <= 0 || row.contains(document.activeElement) && row.matches(':focus-within:has(:focus-visible)')) return;
    const progress = clamp((innerHeight - rect.top) / (innerHeight + rect.height));
    const x = way < 0 ? -extra * progress : -extra * (1 - progress);
    row.style.transform = `translate3d(${x}px, 0, 0)`;
  });
  // Au clavier, la rangée amène l'ongle choisi à l'écran.
  drifts.forEach(({ row }) => row.addEventListener('focusin', (event) => {
    if (!event.target.matches(':focus-visible')) return;
    const link = event.target;
    row.parentElement.scrollLeft = 0;
    row.style.transform = `translate3d(${-Math.min(Math.max(0, link.offsetLeft - innerWidth / 2 + link.offsetWidth / 2), row.scrollWidth - innerWidth)}px, 0, 0)`;
  }));

  const scenes = [];
  customElements.define('pose-scene', class extends HTMLElement {
    async connectedCallback() {
      this.steps = $$('.scene__steps li', this);
      if (!sample || this.steps.length < 4) return;
      this.hand = handOf($('[data-hand]', this));
      document.addEventListener('pose:tone', () => this.dress());
      await this.dress();
      this.classList.add('is-live');
      scenes.push(this);
      this.draw();
    }
    // Les ongles à poser : cinq découpes prises sur la vraie photo.
    async dress() {
      const { hand } = this;
      await hand.start();
      const set = await kit(this.dataset.photo, Pose.tone).catch(() => null);
      if (!set?.shape || !hand.now) return;
      this.set = set;
      this.nails?.forEach((node) => node.remove());
      this.nails = set.shape.map((nail) => {
        const [bx, by, ux, uy, l, w] = nail;
        const node = document.createElement('canvas'); const s = 1200; const k = s / 100;
        const [wide, tall] = [w * 1.4 * k, l * 1.16 * k];
        node.width = wide; node.height = tall; node.className = 'hand__fly';
        node.style.width = `${wide / 12}%`; node.style.height = `${tall / 12}%`;
        const pen = node.getContext('2d');
        pen.translate(wide / 2, tall / 2); pen.rotate(-Math.atan2(ux, -uy)); pen.translate(-(bx + ux * l / 2) * k, -(by + uy * l / 2) * k);
        alone(pen, nail, k);
        if (set.nails) { pen.drawImage(set.nails, 0, 0, s, s); pen.globalCompositeOperation = 'source-atop'; pen.drawImage(set.gloss, 0, 0, s, s); }
        hand.el.append(node);
        return node;
      });
      this.draw();
    }
    draw() {
      const { hand, set } = this;
      const box = this.getBoundingClientRect();
      if (!set || box.bottom < -200 || box.top > innerHeight + 200) return;
      // p : 0 à 4, une unité par étape, comptée quand l'étape passe à la hauteur de lecture
      const line = innerHeight * (innerWidth >= 990 ? 0.55 : 0.76);
      let p = 0;
      this.steps.forEach((step, index) => {
        const rect = step.getBoundingClientRect();
        if (rect.top <= line) p = index + clamp((line - rect.top) / rect.height);
      });
      const now = Math.min(3, Math.floor(p));
      if (now !== this.now) { this.now = now; this.steps.forEach((step, index) => step.classList.toggle('is-now', index === now)); }
      const unit = hand.side / 100;
      const parts = set.shape.map(([bx, by, ux, uy, l, w], index) => {
        const come = smooth((p - 0.75 - index * 0.09) / 0.55);         // 2 : les ongles se présentent
        const land = smooth((p - 1.95 - index * 0.2) / 0.36);          // 3 : ils se posent un par un
        const gap = mix(34, 10, come) * (1 - land);
        const tilt = mix(index % 2 ? 0.7 : -0.6, 0, come);
        const node = this.nails[index];
        node.style.opacity = land < 1 ? come : 0;
        node.style.transform = `translate(${(bx + ux * (l / 2 + gap) + (1 - come) * 14 - w * 0.7) * unit}px, ${(by + uy * (l / 2 + gap) - l * 0.58) * unit}px) rotate(${Math.atan2(ux, -uy) + tilt}rad) scale(${mix(mix(1.5, 1.14, come), 1, land)})`;
        return clamp((land - 0.9) / 0.1);
      });
      hand.over = { set, parts };
      hand.paint();
    }
  });

  let queued = false;
  const frame = () => { queued = false; drift(); scenes.forEach((scene) => scene.draw()); };
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  addEventListener('load', request);
  request();
})();
