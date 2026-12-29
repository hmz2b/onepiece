/* Pose Chérie : la main. Teint, pose des ongles un par un, scènes au défilement.
   Les photos sont pose-<modèle>.jpg, -t1/-t2/-t4/-t5.webp (teints), -n.webp (ongles seuls), -o.webp (un ongle).
   Les positions ci-dessous sont en % du carré de la photo : elles valent pour tous les modèles. */
(() => {
  const root = document.documentElement;
  const motion = root.classList.contains('motion');
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

  // x, y, largeur, hauteur de la zone de l'ongle ; zone de peau à renouveler ; axe du doigt ; angle retiré
  const FINGERS = [
    { nail: [51.5, 9, 17.5, 28], skin: [43, 0, 30, 43], axis: [-0.354, -0.935] },
    { nail: [24, 13.5, 20, 27], skin: [20, 4, 31, 43], axis: [-0.388, -0.921], cut: 'polygon(0 0, 100% 0, 100% 100%, 42% 100%, 0 62%)' },
    { nail: [13, 28, 19.5, 30], skin: [7, 21, 32, 43], axis: [-0.404, -0.915], cut: 'polygon(0 0, 55% 0, 100% 48%, 100% 100%, 0 100%)' },
    { nail: [3.5, 69, 20.5, 23], skin: [0, 59, 29, 38], axis: [-0.491, -0.871] },
  ];

  /* Adresses : Shopify garde le nom du fichier, seul le suffixe change. */
  const sample = $('[data-pose]')?.getAttribute('src') || '';
  const address = (ref, suffix) => sample.replace(/pose-[\w-]+\.(jpg|webp)/, `pose-${ref}${suffix}`);
  const file = (ref, tone = Pose.tone) => address(ref, tone === 3 ? '.jpg' : `-t${tone}.webp`);
  const cache = new Map();
  const load = (src) => {
    if (!cache.has(src)) {
      const image = new Image();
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
    image.src = src; image.alt = alt || ''; image.dataset.pose = ref; image.className = 'is-on';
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

  const Pose = window.Pose = {
    tone: 3,
    warm(ref) {
      load(file(ref)).catch(() => {});
      load(address(ref, '-n.webp')).catch(() => {});
    },

    /* Pose les ongles d'un modèle sur la main affichée. Un nouvel appel remplace le précédent. */
    async press(hand, ref, alt) {
      const run = hand.run = {};
      const src = file(ref);
      const sheet = address(ref, '-n.webp');
      const nails = Promise.race([load(sheet).catch(() => null), new Promise((done) => { setTimeout(done, 900); })]);
      try { await load(src); } catch {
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
      const settle = () => {
        const next = photo(ref, file(ref), alt);
        hand.append(next);
        $$('img', hand).forEach((image) => image !== next && image.remove());
        const clean = () => { if (hand.run === run) $$('.hand__patch, .hand__nail', hand).forEach((node) => node.remove()); };
        next.decode().then(clean, clean);
        picker?.classList.add('is-posed');
      };
      if (shown?.dataset.pose === ref && picker?.classList.contains('is-posed')) return;
      if (!ready || !shown || document.hidden) { settle(); return; }

      const unit = hand.clientWidth / 100;
      const landings = FINGERS.map((finger, index) => {
        const patch = document.createElement('div');
        patch.className = 'hand__patch';
        place(patch, finger.skin, src);
        const nail = nailNode(finger, sheet);
        const [ax, ay] = finger.axis;
        const far = 17 * unit;
        const spin = index % 2 ? 16 : -14;
        hand.append(patch, nail);
        const delay = index * 95;
        nail.animate([
          { opacity: 0, transform: `translate(${ax * far + 10 * unit}px, ${ay * far}px) rotate(${spin}deg) scale(1.5)`, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' },
          { opacity: 1, offset: 0.3 },
          { opacity: 1, transform: `translate(${ax * 1.2 * unit}px, ${ay * 1.2 * unit}px) rotate(0deg) scale(1.08)`, offset: 0.72, easing: 'cubic-bezier(0.4, 0, 0.6, 1)' },
          { opacity: 1, transform: 'translate(0, 0) scale(0.975)', offset: 0.88 },
          { opacity: 1, transform: 'none' },
        ], { duration: 680, delay, fill: 'both' });
        return patch.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 130, delay: delay + 500, fill: 'both' }).finished;
      });
      if (picker) {
        hand.animate([{ transform: 'none' }, { transform: 'scale(1.012)', offset: 0.6 }, { transform: 'none' }], { duration: 1000, easing: 'ease-in-out' });
      }
      await Promise.all([...landings, new Promise((done) => { setTimeout(done, 970); })]).catch(() => {});
      if (hand.run === run) settle();
    },

    /* Un ongle part du bouton et rejoint le panier. */
    fly(form) {
      const scope = form.closest('.picker, .card, product-info');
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
    if (motion) await next.animate([{ clipPath: 'circle(0% at 78% 108%)' }, { clipPath: 'circle(135% at 78% 108%)' }], { duration: 900, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }).finished.catch(() => {});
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

  /* ---------- Contenu ajouté après coup (panier, filtres, recherche) ---------- */
  new MutationObserver((records) => {
    let tones = false;
    records.forEach(({ addedNodes }) => addedNodes.forEach((node) => {
      if (node.nodeType !== 1 || node.closest('.hand')) return;
      if (Pose.tone !== 3) (node.matches('[data-pose]') ? [node] : $$('[data-pose]', node)).forEach((image) => dress(image));
      if (sample && (node.matches('[data-tones]') || $('[data-tones]', node))) { enableTones(node.parentElement || node); tones = true; }
    }));
    if (tones) paintTones();
  }).observe(document.body, { childList: true, subtree: true });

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

  const first = $('.picker h1');
  if (first) words(first);
  $$('.picker .swatches li').forEach((node, index) => node.animate([{ opacity: 0, transform: 'translateY(-28px) rotate(-6deg)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 250 + index * 24, easing: EASE, fill: 'backwards' }));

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
  const stage = $('.picker__stage');
  if (stage && matchMedia('(hover: hover) and (pointer: fine)').matches) {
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
  }

  /* D'une carte à sa fiche : la photo garde sa place à l'écran. */
  const main = $('.gallery__item--hand');
  if (main) main.style.viewTransitionName = 'pose';
  document.addEventListener('click', (event) => {
    const link = event.target.closest('.card__title a, .picker [data-link]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (main) main.style.viewTransitionName = '';
    const media = link.closest('.card') ? $('.card__media', link.closest('.card')) : stage;
    if (media) media.style.viewTransitionName = 'pose';
  });
  addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    $$('.card__media, .picker__stage').forEach((node) => { node.style.viewTransitionName = ''; });
    if (main) main.style.viewTransitionName = 'pose';
  });
})();
