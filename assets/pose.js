/* Pose Chérie : la main. Teint, pose des ongles un par un, scènes au défilement.
   Les photos sont pose-<modèle>.jpg, -t1/-t2/-t4/-t5.webp (teints), -n.webp (ongles seuls), -o.webp (un ongle).
   Les positions ci-dessous sont en % du carré de la photo, de l'index au pouce : elles valent pour tous les modèles. */
(() => {
  const root = document.documentElement;
  const motion = root.classList.contains('motion');
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

  // x, y, largeur, hauteur de la zone de l'ongle ; zone de peau à renouveler ; axe du doigt ; contour pour ne pas prendre l'ongle voisin
  const FINGERS = [
    { nail: [54.3, 35.8, 22.6, 27.0], skin: [52.3, 33.9, 26.5, 30.5], axis: [0.533, 0.846], cut: 'polygon(0.0% 21.6%, 59.0% 100.0%, 100.0% 78.4%, 41.0% 0.0%)' },
    { nail: [54.3, 56.9, 26.3, 28.2], skin: [52.2, 54.9, 30.3, 32.0], axis: [0.639, 0.769], cut: 'polygon(0.0% 26.8%, 65.3% 100.0%, 100.0% 73.2%, 34.7% 0.0%)' },
    { nail: [51.1, 71.5, 25.8, 25.1], skin: [49.1, 69.5, 29.5, 28.8], axis: [0.733, 0.68], cut: 'polygon(0.0% 32.0%, 71.1% 100.0%, 100.0% 68.0%, 28.9% 0.0%)' },
    { nail: [44.4, 81.5, 22.2, 18.5], skin: [42.6, 79.7, 25.4, 20.3], axis: [0.784, 0.621], cut: 'polygon(0.0% 38.4%, 74.6% 109.3%, 100.0% 70.9%, 25.4% 0.0%)' },
    { nail: [47.8, 0.0, 19.3, 18.6], skin: [46.7, 0.0, 21.9, 20.1], axis: [-0.678, -0.735], cut: 'polygon(100.0% 80.2%, 20.7% -9.1%, 0.0% 10.7%, 79.3% 100.0%)' },
  ];

  /* Adresses : Shopify garde le nom du fichier, seul le suffixe change. */
  const sample = $('[data-pose]')?.getAttribute('src') || '';
  const address = (ref, suffix) => sample.replace(/pose-[\w-]+\.(jpg|webp)/, `pose-${ref}${suffix}`);
  const file = (ref, tone = Pose.tone) => address(ref, tone === 3 ? '.jpg' : `-t${tone}.webp`);
  const cache = new Map();
  const load = (src, shape) => {
    if (!cache.has(src)) {
      const image = new Image();
      if (shape) image.crossOrigin = 'anonymous';   // un masque se charge ainsi, sinon il part deux fois
      image.src = src;
      cache.set(src, image.decode().then(() => src, (error) => { cache.delete(src); throw error; }));
    }
    return cache.get(src);
  };
  const place = (node, [x, y, w, h], src) => {
    Object.assign(node.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });
    const sheet = node.firstElementChild || node;
    sheet.style.backgroundImage = `url("${src}")`;
    sheet.style.backgroundSize = `${10000 / w}% ${10000 / h}%`;
    sheet.style.backgroundPosition = `${(x / (100 - w)) * 100}% ${(y / (100 - h)) * 100}%`;
  };
  const photo = (ref, src, alt) => {
    const image = new Image();
    image.src = src; image.alt = alt || ''; image.dataset.pose = ref; image.dataset.shade = ref; image.className = 'is-on';
    image.width = 1200; image.height = 1200;
    return image;
  };
  const nailNode = (finger, src) => {
    const node = document.createElement('div');
    node.className = 'hand__nail';
    const sheet = document.createElement('i');
    if (finger.cut) sheet.style.clipPath = finger.cut;
    node.append(sheet);
    place(node, finger.nail, src);
    return node;
  };

  /* Main découpée sur un fond de couleur : le contour suit la photo, le fond suit le modèle. */
  const fit = (box, [x, y, w, h]) => {
    box.style.maskSize = `${10000 / w}% ${10000 / h}%`;
    box.style.maskPosition = `${(x / (100 - w)) * 100}% ${(y / (100 - h)) * 100}%`;
  };
  // L'ancien ongle, parfois plus long, s'efface là où le nouveau vient de se poser.
  const carve = (image, zones) => {
    const put = (name, first, rest) => { image.style[name] = zones.length ? [first, ...zones.map(rest)].join(', ') : ''; };
    put('maskImage', 'var(--cutout)', () => 'linear-gradient(#000 0 0)');
    put('maskSize', '100% 100%', ([, , w, h]) => `${w}% ${h}%`);
    put('maskPosition', '0 0', ([x, y, w, h]) => `${(x / (100 - w)) * 100}% ${(y / (100 - h)) * 100}%`);
    put('maskRepeat', 'no-repeat', () => 'no-repeat');
    put('maskComposite', 'subtract', () => 'add');
  };
  // La couleur du modèle s'étale depuis l'ongle qui vient de se poser.
  const wash = (hand, ref) => {
    const box = hand.closest('.cutout');
    if (!box || (box.goal || box.dataset.shade) === ref) return;
    box.goal = ref;
    if (!motion || document.hidden) { box.dataset.shade = ref; return; }
    const sheet = document.createElement('i');
    sheet.className = 'wash'; sheet.dataset.shade = ref;
    box.insertBefore(sheet, hand);
    const done = () => { if (sheet.isConnected) { box.dataset.shade = ref; sheet.remove(); } };
    sheet.animate([{ clipPath: 'circle(0% at 66% 50%)' }, { clipPath: 'circle(142% at 66% 50%)' }], { duration: 1000, easing: 'cubic-bezier(0.4, 0, 0.1, 1)' }).finished.then(done, done);
  };

  const Pose = window.Pose = {
    tone: 3,
    warm(ref) {
      load(file(ref)).catch(() => {});
      load(address(ref, '-n.webp')).catch(() => {});
      load(address(ref, '-a.webp'), true).catch(() => {});
    },
    address,

    /* Pose les ongles d'un modèle sur la main affichée. Un nouvel appel remplace le précédent. */
    async press(hand, ref, alt) {
      const run = hand.run = {};
      const src = file(ref);
      const sheet = address(ref, '-n.webp');
      const nails = Promise.race([load(sheet).catch(() => null), new Promise((done) => { setTimeout(done, 900); })]);
      const cut = hand.closest('.cutout');
      const outline = cut && load(address(ref, '-a.webp'), true).catch(() => null);
      try { await load(src); await outline; } catch {
        // Photo introuvable : la main de départ laisse la place à la photo de la page.
        $('.hand__base', hand)?.remove();
        hand.closest('.picker')?.classList.add('is-posed');
        return;
      }
      const ready = motion && await nails;
      if (hand.run !== run) return;
      $$('.hand__patch, .hand__nail', hand).forEach((node) => node.remove());
      const picker = hand.closest('.picker');
      const old = $$('img', hand).filter((image) => image.classList.contains('hand__base') || !picker || picker.classList.contains('is-posed'));
      const shown = old.at(-1);
      const covered = [];
      if (cut) old.forEach((image) => carve(image, []));
      const settle = () => {
        const next = photo(ref, file(ref), alt);
        const past = $$('img', hand);
        hand.append(next);
        const clear = () => past.forEach((image) => image.remove());
        if (cut && !document.hidden) requestAnimationFrame(() => requestAnimationFrame(clear)); else clear();
        wash(hand, ref);
        const clean = () => { if (hand.run === run) $$('.hand__patch, .hand__nail', hand).forEach((node) => node.remove()); };
        next.decode().then(clean, clean);
        picker?.classList.add('is-posed');
        shine(hand, ref, true);
      };
      if (shown?.dataset.pose === ref && picker?.classList.contains('is-posed')) return;
      if (!ready || !shown || document.hidden) { settle(); return; }

      const unit = hand.clientWidth / 100;
      $('.hand__shine', hand)?.remove();
      const landings = FINGERS.map((finger, index) => {
        const patch = document.createElement('div');
        patch.className = 'hand__patch';
        place(patch, finger.skin, src);
        if (cut) { patch.dataset.shade = ref; fit(patch, finger.skin); }
        const nail = nailNode(finger, sheet);
        const [ax, ay] = finger.axis;
        const far = 17 * unit;
        const spin = index % 2 ? 16 : -14;
        hand.append(patch, nail);
        const delay = index * 80;
        nail.animate([
          { opacity: 0, transform: `translate(${ax * far + 10 * unit}px, ${ay * far}px) rotate(${spin}deg) scale(1.5)`, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' },
          { opacity: 1, offset: 0.3 },
          { opacity: 1, transform: `translate(${ax * 1.2 * unit}px, ${ay * 1.2 * unit}px) rotate(0deg) scale(1.08)`, offset: 0.72, easing: 'cubic-bezier(0.4, 0, 0.6, 1)' },
          { opacity: 1, transform: 'translate(0, 0) scale(0.975)', offset: 0.88 },
          { opacity: 1, transform: 'none' },
        ], { duration: 680, delay, fill: 'both' });
        return patch.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 130, delay: delay + 500, fill: 'both' }).finished.then(() => {
          if (!cut || hand.run !== run) return;
          covered.push(finger.skin);
          old.forEach((image) => carve(image, covered));
        });
      });
      setTimeout(() => { if (hand.run === run) wash(hand, ref); }, 430);
      if (picker) {
        hand.animate([{ transform: 'none' }, { transform: 'scale(1.012)', offset: 0.6 }, { transform: 'none' }], { duration: 1000, easing: 'ease-in-out' });
      }
      await Promise.all([...landings, new Promise((done) => { setTimeout(done, 970); })]).catch(() => {});
      if (hand.run === run) settle();
    },

    /* À l'arrivée : les ongles se pressent l'un après l'autre, la lumière passe. */
    greet(hand) {
      const { pose } = $('img:last-of-type', hand)?.dataset || {};
      if (!motion || !pose || document.hidden) return;
      const run = hand.run = {};
      load(address(pose, '-n.webp')).then((sheet) => {
        if (hand.run !== run) return;
        FINGERS.forEach((finger, index) => {
          const node = nailNode(finger, sheet);
          hand.append(node);
          node.animate([{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'scale(1.13)', offset: 0.4 }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 90 * index, easing: 'ease-in-out' }).finished.then(() => node.remove(), () => node.remove());
        });
        shine(hand, pose, true);
      }, () => {});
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

  /* ---------- Reflet : une lumière qui glisse sur les ongles, plus vive sur les chromés ---------- */
  const mirrors = Object.fromEntries((window.poseMirrors || '').split(' ').map((item) => item.split(':')));
  const lit = new Set();
  const light = { goal: 0, now: 0, live: false, pointer: 0, tilt: 0 };
  const paintLight = (node) => {
    if (!node.isConnected) { lit.delete(node); return; }
    const span = node.parentElement.clientWidth * 0.242;
    node.firstElementChild.style.transform = `translateX(${((light.now % 1) * span).toFixed(1)}px)`;
  };
  const moveLight = () => {
    light.now += (light.goal - light.now) * 0.09;
    lit.forEach(paintLight);
    light.live = Math.abs(light.goal - light.now) > 0.002 && lit.size > 0;
    if (light.live) requestAnimationFrame(moveLight);
  };
  const aimLight = () => {
    light.goal = light.pointer + light.tilt + (scrollY / innerHeight) * 0.9;
    if (!light.live && lit.size) { light.live = true; requestAnimationFrame(moveLight); }
  };
  const watchLight = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) { lit.add(target); paintLight(target); } else lit.delete(target);
  }));
  function shine(hand, ref, glint) {
    if (!motion || !CSS.supports('mask-size', '1px')) return;
    const old = $('.hand__shine', hand);
    if (old) { lit.delete(old); watchLight.unobserve(old); old.remove(); }
    const node = document.createElement('div');
    node.className = `hand__shine ${mirrors[ref] ? `hand__shine--${mirrors[ref]}` : ''}`;
    node.style.maskImage = `url("${address(ref, '-n.webp')}")`;
    node.append(document.createElement('i'));
    hand.append(node);
    watchLight.observe(node);
    if (glint) node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    if (glint) node.firstElementChild.animate([{ translate: '-18% 0' }, { translate: '0 0' }], { duration: 1300, easing: EASE });
  }

  /* ---------- Teint ---------- */
  const KEY = 'pose-teint';
  const dress = (image, live) => {
    const { pose, kind } = image.dataset;
    if (!pose) return;
    image.dataset.first ??= JSON.stringify([image.getAttribute('src'), image.getAttribute('srcset')]);
    const [src, srcset] = JSON.parse(image.dataset.first);
    const native = Pose.tone === 3;
    const wanted = native && !image.classList.contains('is-on') ? src : file(pose);
    if (image.getAttribute('src') === wanted) return;
    const apply = () => {
      image.classList.toggle('is-crop', kind === 'detail' && !native);
      if (native && srcset) image.setAttribute('srcset', srcset); else image.removeAttribute('srcset');
      image.src = wanted;
    };
    if (live && image.loading !== 'lazy') load(wanted).then(apply, () => {}); else apply();
  };
  // Le teint remonte du poignet vers les doigts.
  const sweep = async (hand) => {
    const current = $$('img', hand).at(-1);
    const { pose } = current?.dataset || {};
    if (!pose) return;
    if (hand.closest('.picker') && !hand.closest('.picker').classList.contains('is-posed')) { dress(current); return; }
    const run = hand.run = {};
    const src = file(pose);
    try { await load(src); } catch { return; }
    if (hand.run !== run) return;
    $$('.hand__patch, .hand__nail', hand).forEach((node) => node.remove());
    const next = photo(pose, src, current.alt);
    hand.append(next);
    if (motion) await next.animate([{ clipPath: 'circle(0% at 96% 104%)' }, { clipPath: 'circle(150% at 96% 104%)' }], { duration: 900, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }).finished.catch(() => {});
    if (hand.run === run) $$('img', hand).forEach((image) => image !== next && image.remove());
  };
  const paintTones = () => $$('[data-tone]').forEach((button) => button.setAttribute('aria-pressed', String(Number(button.dataset.tone) === Pose.tone)));
  const setTone = (tone, live) => {
    Pose.tone = tone;
    paintTones();
    $$('[data-pose]').forEach((image) => { if (!live || !image.closest('[data-stage], [data-hand]')) dress(image, live); });
    if (live) $$('[data-stage], [data-hand]').forEach((hand) => { if (!hand.closest('pose-scene')) sweep(hand); });
    document.dispatchEvent(new CustomEvent('pose:tone'));
  };
  const enableTones = (scope) => $$('[data-tones]', scope).forEach((node) => { node.hidden = false; });
  let saved = 3;
  try { saved = Number(localStorage.getItem(KEY)) || 3; } catch { /* stockage bloqué */ }
  if (sample) {
    enableTones(document);
    if (saved !== 3 && saved > 0 && saved < 6) setTone(saved);
    document.addEventListener('click', (event) => {
      const button = event.target.closest('[data-tone]');
      if (!button || Number(button.dataset.tone) === Pose.tone) return;
      try { localStorage.setItem(KEY, button.dataset.tone); } catch { /* stockage bloqué */ }
      setTone(Number(button.dataset.tone), true);
    });
  }

  /* ---------- Bijoux : des calques posés sur la main, au même cadrage que les photos ---------- */
  const TRAY = 'pose-bagues';
  const RINGS = { anneau: [-0.8, 0.3], duo: [0.5, 0.87], jonc: [0.66, 0.75], phalange: [0.8, 0.6] };
  let worn = { metal: 'or', list: ['anneau', 'phalange'] };
  try { worn = { ...worn, ...JSON.parse(localStorage.getItem(TRAY)) }; } catch { /* stockage bloqué */ }
  const trays = new Set();
  const enableJewels = (box) => {
    const hand = $('.hand', box.closest('.picker, .show, .match') || box);
    if (!sample || !hand || !box.hidden) return;
    const draw = (fresh) => {
      box.dataset.metal = worn.metal;
      $$('[data-metal]', box).forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.metal === worn.metal)));
      $$('[data-jewel]', box).forEach((button) => {
        const name = button.dataset.jewel;
        const on = worn.list.includes(name);
        button.setAttribute('aria-pressed', String(on));
        let layer = $(`[data-layer="${name}"]`, hand);
        if (!on) { layer?.remove(); return; }
        if (!layer) {
          layer = document.createElement('i');
          layer.className = 'hand__jewel'; layer.dataset.layer = name;
          hand.append(layer);
        }
        const src = address(`j-${name}-${worn.metal}`, '.webp');
        load(src).then(() => {
          layer.style.backgroundImage = `url("${src}")`;
          if (!motion || (fresh !== name && fresh !== true)) return;
          // La bague glisse depuis le bout du doigt.
          const [x, y] = RINGS[name].map((side) => side * hand.clientWidth * 0.07);
          layer.animate([{ opacity: 0, transform: `translate(${x}px, ${y}px)` }, { opacity: 1, offset: 0.4 }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
        }, () => layer.remove());
      });
    };
    box.hidden = false;
    box.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      const { metal, jewel } = button.dataset;
      if (metal) worn.metal = metal;
      if (jewel) worn.list = worn.list.includes(jewel) ? worn.list.filter((name) => name !== jewel) : [...worn.list, jewel];
      $('[data-gallery]', box.closest('.show') || box)?.scrollTo({ left: 0 });
      try { localStorage.setItem(TRAY, JSON.stringify(worn)); } catch { /* stockage bloqué */ }
      trays.forEach((paint) => paint(metal ? true : jewel));
    });
    const paint = (fresh) => { if (box.isConnected) draw(fresh); else trays.delete(paint); };
    trays.add(paint);
    draw(true);
  };
  $$('[data-jewels]').forEach(enableJewels);

  /* ---------- Contenu ajouté après coup (panier, filtres, recherche) ---------- */
  new MutationObserver((records) => {
    let tones = false;
    records.forEach(({ addedNodes }) => addedNodes.forEach((node) => {
      if (node.nodeType !== 1 || node.closest('.hand')) return;
      if (Pose.tone !== 3) (node.matches('[data-pose]') ? [node] : $$('[data-pose]', node)).forEach((image) => dress(image));
      if (sample && (node.matches('[data-tones]') || $('[data-tones]', node))) { enableTones(node.parentElement || node); tones = true; }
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
  const wake = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    wake.unobserve(target);
    const image = $$('img', target).at(-1);
    if (image?.dataset.pose && !$('.hand__shine, .hand__nail', target)) shine(target, image.dataset.pose, true);
  }), { rootMargin: '200px' });
  $$('[data-hand]').filter((hand) => !hand.closest('pose-scene')).forEach((hand) => wake.observe(hand));
  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    light.pointer = (event.clientX / innerWidth) * 1.3 + (event.clientY / innerHeight) * 0.5;
    aimLight();
  }, { passive: true });
  addEventListener('scroll', aimLight, { passive: true });
  // Sur iPhone, l'inclinaison demande une autorisation : on ne la demande pas, le défilement suffit.
  if (window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission && matchMedia('(pointer: coarse)').matches) {
    addEventListener('deviceorientation', (event) => {
      if (event.gamma === null) return;
      light.tilt = event.gamma / 40 + event.beta / 60;
      aimLight();
    }, { passive: true });
  }

  /* ---------- Défilement ---------- */
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (value) => Math.min(1, Math.max(0, value));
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
      this.hand = $('[data-hand]', this);
      this.steps = $$('.scene__steps li', this);
      this.base = $('img', this.hand);
      this.ref = this.dataset.photo;
      if (!sample || this.steps.length < 4) return;
      this.after = photo(this.ref, file(this.ref), '');
      this.after.loading = 'lazy';
      this.after.style.opacity = 0;
      this.nails = FINGERS.map((finger) => nailNode(finger, address(this.ref, '-n.webp')));
      this.patches = FINGERS.map((finger) => {
        const node = document.createElement('div');
        node.className = 'hand__patch';
        place(node, finger.skin, file(this.ref));
        return node;
      });
      this.hand.append(...this.patches, this.after, ...this.nails);
      this.classList.add('is-live');
      document.addEventListener('pose:tone', () => {
        dress(this.base);
        this.after.src = file(this.ref);
        this.patches.forEach((node, index) => place(node, FINGERS[index].skin, file(this.ref)));
      });
      scenes.push(this);
      this.draw();
    }
    draw() {
      const box = this.getBoundingClientRect();
      if (box.bottom < -200 || box.top > innerHeight + 200) return;
      // p : 0 à 4, une unité par étape, comptée quand l'étape passe à la hauteur de lecture
      const wide = innerWidth >= 990;
      const line = innerHeight * (wide ? 0.55 : 0.76);
      let p = 0;
      this.steps.forEach((step, index) => {
        const rect = step.getBoundingClientRect();
        if (rect.top <= line) p = index + clamp((line - rect.top) / rect.height);
      });
      const now = Math.min(3, Math.floor(p));
      if (now !== this.now) { this.now = now; this.steps.forEach((step, index) => step.classList.toggle('is-now', index === now)); }
      const unit = this.hand.clientWidth / 100;
      FINGERS.forEach((finger, index) => {
        const come = smooth((p - 0.75 - index * 0.09) / 0.55);         // 2 : les ongles se présentent
        const land = smooth((p - 1.95 - index * 0.2) / 0.36);          // 3 : ils se posent un par un
        const push = Math.sin(clamp((p - 3.1 - index * 0.07) / 0.4) * Math.PI);   // 4 : pression
        const [ax, ay] = finger.axis;
        const gap = mix(34, 10, come) * (1 - land);
        const tilt = mix(index % 2 ? 40 : -34, 0, come);
        const scale = mix(mix(1.5, 1.14, come), 1, land) - push * 0.035;
        this.nails[index].style.opacity = come;
        this.nails[index].style.transform = `translate(${ax * gap * unit + (1 - come) * 14 * unit}px, ${ay * gap * unit}px) rotate(${tilt}deg) scale(${scale})`;
        this.patches[index].style.opacity = smooth((land - 0.86) / 0.14);
      });
      this.after.style.opacity = p > 3.05 ? 1 : 0;
      this.hand.style.transform = `scale(${mix(1.16, 1, smooth(p / 3.6))}) translateY(${mix(0, 1.5, smooth(p))}%)`;
    }
  });

  let queued = false;
  const frame = () => { queued = false; drift(); scenes.forEach((scene) => scene.draw()); };
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  addEventListener('load', request);
  request();

  /* La main suit légèrement le pointeur. */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) $$('.picker__stage, .match__stage').forEach((stage) => {
    const inner = $('.hand', stage);
    const goal = [0, 0]; const spot = [0, 0]; let live = false;
    const step = () => {
      spot[0] += (goal[0] - spot[0]) * 0.07; spot[1] += (goal[1] - spot[1]) * 0.07;
      inner.style.translate = `${spot[0].toFixed(2)}px ${spot[1].toFixed(2)}px`;
      live = Math.abs(goal[0] - spot[0]) + Math.abs(goal[1] - spot[1]) > 0.1;
      if (live) requestAnimationFrame(step);
    };
    const aim = (x, y) => { goal[0] = x; goal[1] = y; if (!live) { live = true; requestAnimationFrame(step); } };
    inner.style.scale = '1.04';
    stage.addEventListener('pointermove', (event) => {
      const rect = stage.getBoundingClientRect();
      aim(((event.clientX - rect.left) / rect.width - 0.5) * -20, ((event.clientY - rect.top) / rect.height - 0.5) * -14);
    });
    stage.addEventListener('pointerleave', () => aim(0, 0));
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
      morph(shot(), stage, () => box.showModal()).then(() => Pose.greet($('.hand', stage)));
      return;
    }
    const close = event.target.closest('[data-try-close]');
    if (close) { leave(close.closest('dialog')); return; }
    const tab = event.target.closest('[data-group-tab]');
    if (tab) {
      const panel = tab.closest('.picker');
      panel.dataset.group = tab.dataset.groupTab;
      $$('[data-group-tab]', panel).forEach((other) => other.setAttribute('aria-pressed', String(other === tab)));
      return;
    }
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
})();
