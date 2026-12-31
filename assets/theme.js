/* Pose Chérie : comportements du thème, sans dépendance. */
(() => {
  const config = JSON.parse(document.getElementById('theme-config').textContent);
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const parse = (html) => new DOMParser().parseFromString(html, 'text/html');
  const announce = (text) => { const node = $('[data-status]'); if (node) node.textContent = text; };
  const define = (name, element) => { if (!customElements.get(name)) customElements.define(name, element); };

  const getHTML = async (url, signal) => {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(String(response.status));
    return parse(await response.text());
  };
  const showError = (scope, message) => {
    const node = scope && $('[data-error]', scope);
    if (!node) return announce(message || '');
    node.textContent = message || '';
    node.hidden = !message;
  };
  // Remplace un contenu en gardant le focus clavier sur le même champ.
  const swap = (target, source) => {
    const id = target.contains(document.activeElement) ? document.activeElement.id : null;
    target.innerHTML = source.innerHTML;
    if (id) document.getElementById(id)?.focus({ preventScroll: true });
    syncFavorites();
  };

  /* Fenêtres */
  const openDialog = (id) => {
    const dialog = document.getElementById(id);
    if (!dialog) return false;
    $$('dialog[open]').forEach((other) => other !== dialog && other.close());
    if (!dialog.open) dialog.showModal();
    if (id === 'favoris') loadFavorites();
    return true;
  };

  /* Panier */
  const cartSections = () => ['cart-drawer', $('[data-cart-page]')?.dataset.cartPage].filter(Boolean);

  const paintCart = (sections) => {
    Object.entries(sections || {}).forEach(([id, html]) => {
      if (!html) return;
      const source = $('[data-cart-body]', parse(html));
      const target = id === 'cart-drawer' ? $('#panier [data-cart-body]') : $('[data-cart-page] [data-cart-body]');
      if (!source || !target) return;
      swap(target, source);
      const count = Number(source.dataset.count);
      $$('[data-cart-count]').forEach((node) => { node.textContent = count; node.hidden = count === 0; });
    });
  };

  const postCart = async (url, body) => {
    const isForm = body instanceof FormData;
    const response = await fetch(`${url}.js`, {
      method: 'POST',
      headers: { Accept: 'application/json', ...(isForm ? {} : { 'Content-Type': 'application/json' }) },
      body: isForm ? body : JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error('cart'), { text: data.description || data.message });
    return data;
  };

  const addToCart = async (form) => {
    const button = $('[type="submit"]', form);
    if (button.getAttribute('aria-busy') === 'true') return;
    button.setAttribute('aria-busy', 'true');
    showError(form, '');
    try {
      const body = new FormData(form);
      body.append('sections', cartSections().join(','));
      const [data] = await Promise.all([postCart(config.cartAdd, body), window.Pose?.fly(form)]);
      paintCart(data.sections);
      announce(config.added);
      if (!$('[data-cart-page]')) openDialog('panier');
      else $$('dialog[open]').forEach((dialog) => dialog.close());
    } catch (error) {
      showError(form, error.text || config.error);
    } finally {
      button.removeAttribute('aria-busy');
    }
  };

  // Plusieurs articles d'un coup : la page « Composer un lot ».
  window.Boutique = {
    async addItems(items, button, scope) {
      if (button.getAttribute('aria-busy') === 'true') return false;
      button.setAttribute('aria-busy', 'true');
      showError(scope, '');
      try {
        const data = await postCart(config.cartAdd, { items, sections: cartSections() });
        paintCart(data.sections);
        announce(config.added);
        openDialog('panier');
        return true;
      } catch (error) {
        showError(scope, error.text || config.error);
        return false;
      } finally {
        button.removeAttribute('aria-busy');
      }
    },
  };

  let cartQueue = Promise.resolve();
  const changeLine = (line, quantity, scope) => {
    cartQueue = cartQueue.then(async () => {
      try {
        const data = await postCart(config.cartChange, { line, quantity, sections: cartSections() });
        paintCart(data.sections);
        if (data.errors) showError(scope.isConnected ? scope : $('.cart'), data.errors);
      } catch (error) {
        const input = $(`[data-line-input="${line}"]`, scope);
        if (input) input.value = input.defaultValue;
        showError(scope, error.text || config.error);
      }
    });
  };

  /* Ajout rapide */
  const quickAdd = async (link) => {
    link.setAttribute('aria-busy', 'true');
    try {
      const url = new URL(link.href);
      url.searchParams.set('section_id', 'quick-add');
      const source = $('product-info', await getHTML(url));
      if (!source) throw new Error('vide');
      $('[data-quick-add-body]').replaceChildren(document.importNode(source, true));
      openDialog('ajout-rapide');
    } catch {
      location.href = link.href;
    } finally {
      link.removeAttribute('aria-busy');
    }
  };

  /* Favoris, gardés sur l'appareil */
  const FAVORITES = 'pose-cherie-favoris';
  const readFavorites = () => {
    try { return JSON.parse(localStorage.getItem(FAVORITES)) || []; } catch { return []; }
  };
  const writeFavorites = (list) => { try { localStorage.setItem(FAVORITES, JSON.stringify(list)); } catch { /* stockage bloqué */ } };

  function syncFavorites() {
    const list = readFavorites();
    $$('[data-fav]').forEach((button) => button.setAttribute('aria-pressed', String(list.includes(button.dataset.fav))));
    $$('[data-fav-count]').forEach((node) => { node.textContent = list.length; node.hidden = list.length === 0; });
    const empty = $('[data-fav-empty]');
    if (empty) empty.hidden = list.length > 0;
  }

  async function loadFavorites() {
    const box = $('[data-fav-list]');
    const list = readFavorites();
    const cards = await Promise.all(list.map(async (handle) => {
      try {
        return $('.card', await getHTML(`${config.products}${encodeURIComponent(handle)}?section_id=favorite-card`));
      } catch (error) {
        return error.message === '404' ? 'absent' : null;
      }
    }));
    const kept = list.filter((_, index) => cards[index] !== 'absent');
    if (kept.length !== list.length) writeFavorites(kept);
    box.replaceChildren(...cards.filter((card) => card instanceof Element).map((card) => document.importNode(card, true)));
    syncFavorites();
  }

  const toggleFavorite = (handle) => {
    const list = readFavorites();
    writeFavorites(list.includes(handle) ? list.filter((item) => item !== handle) : [handle, ...list]);
    syncFavorites();
    if ($('#favoris')?.open) loadFavorites();
  };

  /* Écouteurs communs */
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.matches('dialog[open]')) {
      const box = target.getBoundingClientRect();
      const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
      if (!inside && event.detail > 0) target.close();
      return;
    }
    const modified = event.metaKey || event.ctrlKey || event.shiftKey;

    const opener = target.closest('[data-open-dialog]');
    if (opener && !modified) { if (openDialog(opener.dataset.openDialog)) event.preventDefault(); return; }
    if (target.closest('[data-close-dialog]')) { target.closest('dialog').close(); return; }

    const favorite = target.closest('[data-fav]');
    if (favorite) { toggleFavorite(favorite.dataset.fav); return; }

    const quick = target.closest('[data-quick-add]');
    if (quick && !modified) { event.preventDefault(); quickAdd(quick); return; }

    const line = target.closest('[data-line]');
    if (line) { event.preventDefault(); changeLine(Number(line.dataset.line), Math.max(0, Number(line.dataset.qty)), line.closest('form')); return; }

    const step = target.closest('[data-step]');
    if (step) {
      const input = $('input', step.closest('.stepper'));
      input.value = Math.max(1, (Number(input.value) || 1) + Number(step.dataset.step));
      return;
    }

    const cookies = target.closest('[data-cookies]');
    if (cookies) {
      if (window.privacyBanner?.showPreferences) { event.preventDefault(); window.privacyBanner.showPreferences(); }
      else if (cookies.getAttribute('href') === '#') event.preventDefault();
      return;
    }

    // Lien vers une ancre depuis une fenêtre : on la ferme.
    if (target.closest('dialog a[href*="#"]')) target.closest('dialog').close();
  });

  document.addEventListener('keydown', (event) => {
    // Un lien au rôle de bouton doit aussi répondre à la barre d'espace.
    if (event.key === ' ' && event.target instanceof Element && event.target.matches('a[role="button"]')) { event.preventDefault(); event.target.click(); }
    // Entrée dans une quantité : on met à jour la ligne, on n'envoie pas la commande.
    if (event.key === 'Enter' && event.target instanceof Element && event.target.matches('[data-line-input]')) { event.preventDefault(); event.target.blur(); }
  });

  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (form.matches('[data-ajax-cart]')) { event.preventDefault(); addToCart(form); }
  });

  document.addEventListener('change', (event) => {
    const input = event.target;
    if (input.matches('[data-line-input]')) changeLine(Number(input.dataset.lineInput), Math.max(0, Math.round(Number(input.value)) || 0), input.form);
  });

  /* Défilement par étapes : annonces et diaporama */
  class Rotator extends HTMLElement {
    connectedCallback() {
      this.slides = $$('[data-slide]', this);
      this.dots = $$('[data-dot]', this);
      this.index = 0;
      this.delay = Number(this.dataset.delay) * 1000;
      $('[data-prev]', this)?.addEventListener('click', () => this.go(this.index - 1, true));
      $('[data-next]', this)?.addEventListener('click', () => this.go(this.index + 1, true));
      this.dots.forEach((dot, index) => dot.addEventListener('click', () => this.go(index, true)));
      this.pauseButton = $('[data-pause]', this);
      this.pauseButton?.addEventListener('click', () => this.setPaused(!this.hasAttribute('data-paused')));
      if (this.slides.length < 2 || !this.delay) return;
      if (calm.matches || config.designMode) return this.setPaused(true);
      this.timer = setInterval(() => {
        if (this.hasAttribute('data-paused') || document.hidden || this.matches(':hover') || this.contains(document.activeElement)) return;
        this.go(this.index + 1);
      }, this.delay);
    }
    disconnectedCallback() { clearInterval(this.timer); }
    setPaused(paused) {
      this.toggleAttribute('data-paused', paused);
      const button = this.pauseButton;
      if (button) button.setAttribute('aria-label', paused ? button.dataset.labelPlay : button.dataset.labelPause);
    }
    go(index, byHand) {
      this.index = (index + this.slides.length) % this.slides.length;
      this.slides.forEach((slide, position) => {
        const active = position === this.index;
        slide.classList.toggle('is-active', active);
        if (this.dots.length) slide.inert = !active;
      });
      this.dots.forEach((dot, position) => (position === this.index ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current')));
      if (byHand) this.setPaused(true);
    }
  }
  // Vidéo muette : la photo reste tant que la vidéo ne tourne pas, et si les animations sont coupées.
  const playFilm = (film) => {
    const host = film.closest('[data-slide], banner-film');
    const button = $('[data-film-toggle]', host);
    const small = matchMedia('(max-width: 989px)');
    let off = calm.matches || Boolean(navigator.connection?.saveData);
    let near = false;
    const mark = () => {
      if (!button) return;
      button.toggleAttribute('data-off', off);
      button.setAttribute('aria-label', off ? button.dataset.labelPlay : button.dataset.labelPause);
    };
    const run = () => {
      const wanted = near && !off && (!host.matches('[data-slide]') || host.classList.contains('is-active'));
      if (!wanted) { film.pause(); return; }
      const src = (small.matches && film.dataset.filmTight) || film.dataset.film;
      if (film.getAttribute('src') !== src) { film.classList.remove('is-on'); film.src = src; }
      film.muted = true;
      film.play().catch(() => {});
    };
    film.addEventListener('playing', () => { film.classList.add('is-on'); if (button) button.hidden = false; });
    if (off && button) button.hidden = false;
    button?.addEventListener('click', () => { off = !off; mark(); run(); });
    small.addEventListener('change', run);
    new MutationObserver(run).observe(host, { attributeFilter: ['class'] });
    new IntersectionObserver(([entry]) => { near = entry.isIntersecting; run(); }).observe(film);
    mark();
  };
  define('announcement-bar', class extends Rotator {});
  define('hero-slideshow', class extends Rotator {
    connectedCallback() {
      super.connectedCallback();
      $$('[data-film]', this).forEach((film) => playFilm(film));
    }
  });

  define('banner-film', class extends HTMLElement {
    connectedCallback() { playFilm($('[data-film]', this)); }
  });

  define('press-marquee', class extends HTMLElement {
    connectedCallback() {
      const button = $('[data-pause]', this);
      button?.addEventListener('click', () => {
        const paused = this.toggleAttribute('data-paused');
        button.setAttribute('aria-label', paused ? button.dataset.labelPlay : button.dataset.labelPause);
      });
    }
  });

  /* Rangée de cartes : les flèches n'apparaissent que s'il y a de quoi défiler */
  define('card-row', class extends HTMLElement {
    connectedCallback() {
      const track = $('[data-track]', this);
      const nav = $('[data-nav]', this);
      if (!track || !nav) return;
      const previous = $('[data-prev]', nav);
      const next = $('[data-next]', nav);
      const move = (way) => track.scrollBy({ left: way * (track.firstElementChild.offsetWidth + 16), behavior: calm.matches ? 'auto' : 'smooth' });
      const update = () => {
        nav.hidden = track.scrollWidth <= track.clientWidth + 2;
        previous.disabled = track.scrollLeft < 8;
        next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 8;
      };
      previous.addEventListener('click', () => move(-1));
      next.addEventListener('click', () => move(1));
      track.addEventListener('scroll', update, { passive: true });
      this.observer = new ResizeObserver(update);
      this.observer.observe(track);
    }
    disconnectedCallback() { this.observer?.disconnect(); }
  });

  /* Onglets au-dessus d'une rangée ; la carte du lot reste toujours en tête */
  define('tab-row', class extends HTMLElement {
    connectedCallback() {
      // Un onglet sans produit disparaît ; avec un seul onglet, la barre aussi.
      const tabs = $$('[data-tab]', this).filter((tab) => {
        tab.hidden = !$(`[data-group="${tab.dataset.tab}"]`, this);
        return !tab.hidden;
      });
      if (tabs.length < 2) $('.segments', this).hidden = true;
      const show = (tab) => {
        tabs.forEach((other) => other.setAttribute('aria-pressed', String(other === tab)));
        $$('[data-group]', this).forEach((item) => { item.hidden = item.dataset.group !== tab.dataset.tab; });
        const track = $('[data-track]', this);
        track.scrollLeft = 0;
        track.dispatchEvent(new Event('scroll'));
      };
      tabs.forEach((tab) => tab.addEventListener('click', () => show(tab)));
      if (tabs[0]) show(tabs[0]);
    }
  });

  /* L'en-tête est posé sur la bannière, puis devient opaque au défilement */
  const header = $('.header');
  if (header && $('[data-overlay], .header__chips')) {
    const settle = () => header.classList.toggle('is-stuck', scrollY > 60);
    addEventListener('scroll', settle, { passive: true });
    settle();
  }

  /* Un filtre ouvert se referme au clic à côté, sur ordinateur */
  document.addEventListener('click', (event) => {
    if (!matchMedia('(min-width: 990px)').matches) return;
    $$('.facet[open]').forEach((facet) => { if (!facet.contains(event.target)) facet.open = false; });
  });

  define('show-more', class extends HTMLElement {
    connectedCallback() {
      const button = $('button', this);
      const panel = $('[data-panel]', this);
      button.addEventListener('click', () => {
        panel.hidden = !panel.hidden;
        button.setAttribute('aria-expanded', String(!panel.hidden));
        button.textContent = panel.hidden ? button.dataset.more : button.dataset.less;
      });
    }
  });

  /* Essayage : l'éventail suit le doigt, se cale sur un ongle, et l'ongle se pose sur la main */
  const bound = (value, low, high) => Math.min(high, Math.max(low, value));
  define('shade-picker', class extends HTMLElement {
    connectedCallback() {
      if (this.stage) return;
      this.stage = $('[data-stage]', this);
      this.fan = $('[data-swatches]', this);
      this.inputs = $$('input', this.fan);
      if (!this.inputs.length) return;
      this.pos = 0; this.goal = 0; this.speed = 0; this.open = calm.matches ? 1 : 0;
      this.filter('', true);
      this.fan.classList.add('is-fan');
      this.fan.addEventListener('change', (event) => this.aim(this.list.indexOf(event.target)));
      const warm = (event) => { const input = $('input', event.target.closest('li') || this); if (input.dataset.photo) window.Pose?.warm(input.dataset.photo); };
      this.fan.addEventListener('pointerover', warm);
      this.drag(this.fan);
      this.drag(this.stage.parentElement);
      this.fan.addEventListener('click', (event) => { if (this.moved >= 6 && event.detail) { event.preventDefault(); event.stopPropagation(); } }, true);
      const tabs = $$('[data-shape-tab]', this);
      tabs.forEach((tab) => {
        const shape = tab.dataset.shapeTab;
        tab.hidden = shape !== '' && !this.inputs.some((input) => input.closest('li').dataset.shape === shape);
        tab.addEventListener('click', () => {
          tabs.forEach((other) => other.setAttribute('aria-pressed', String(other === tab)));
          this.filter(shape);
          this.tell(tab, true);
          const nail = $('.form__nail', tab);
          if (!calm.matches) nail.animate([{ scale: 1 }, { scale: 0.84, offset: 0.25 }, { scale: 1 }], { duration: 520, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
        });
      });
      this.tell(tabs.find((tab) => tab.getAttribute('aria-pressed') === 'true'));
      $$('[data-mode]', this).forEach((button) => button.addEventListener('click', () => this.show(button)));
      new ResizeObserver(() => this.measure()).observe(this.fan);
      if (calm.matches) return;
      // L'éventail s'ouvre quand il arrive à l'écran.
      const view = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        view.disconnect();
        this.born = performance.now();
        this.turn();
      }, { threshold: 0.4 });
      view.observe(this.fan);
    }
    // Un seul menu : les modèles, la forme ou les bagues, au même endroit.
    show(button) {
      const { mode } = button.dataset;
      if ((this.dataset.group || '') === mode) return;
      this.dataset.group = mode;
      const modes = $$('.mode', this);
      modes.forEach((other) => other.setAttribute('aria-pressed', String(other.dataset.mode === mode)));
      if (button.hasAttribute('data-back')) modes[0].focus({ preventScroll: true });
      const back = $('[data-back]', this);
      back.textContent = mode === 'forme' ? back.dataset.tCount.replace('%n', this.list.length) : back.dataset.tBack;
      if (calm.matches) return;
      if (!mode) { this.open = 0.25; this.born = performance.now() - 180; this.turn(); return; }
      $$(mode === 'forme' ? '.form' : '.jewel', this).forEach((node, index) => node.animate([{ opacity: 0, translate: '0 34px', scale: 0.88 }, { opacity: 1, translate: 'none', scale: 1 }], { duration: 480, delay: index * 45, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' }));
    }
    tell(tab, live) {
      if (!tab) return;
      const [title, say, back] = [$('[data-shape-title]', this), $('[data-shape-say]', this), $('[data-back]', this)];
      title.textContent = tab.dataset.title;
      say.textContent = tab.dataset.say;
      $('[data-shape-now]', this).textContent = tab.dataset.shapeTab ? ` : ${tab.dataset.title.toLowerCase()}` : '';
      if (!live) return;
      back.textContent = back.dataset.tCount.replace('%n', this.list.length);
      if (!calm.matches) [title, say].forEach((node, index) => node.animate([{ transform: 'translateY(90%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, delay: index * 50, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' }));
    }
    filter(shape, first) {
      this.inputs.forEach((input) => { input.closest('li').hidden = Boolean(shape) && input.closest('li').dataset.shape !== shape; });
      this.list = this.inputs.filter((input) => !input.closest('li').hidden);
      if (!this.list.length) return;
      this.loop = this.list.length >= 9;
      let index = this.list.findIndex((input) => input.checked);
      if (index < 0) index = this.loop ? 0 : Math.floor((this.list.length - 1) / 2);
      this.pos = this.goal = index; this.speed = 0;
      this.list[index].checked = true;
      this.write(this.list[index], first ? 0 : 1);
      if (first) return;
      if (!calm.matches) { this.open = 0.25; this.born = performance.now() - 180; }
      this.place();
      this.turn();
    }
    measure() {
      const wide = matchMedia('(min-width: 990px)').matches;
      const box = this.fan;
      this.wide = wide;
      this.x = box.clientWidth / 2;
      this.n = this.list[0]?.nextElementSibling?.offsetHeight || 110;
      this.w = this.n * 0.565;
      this.r = wide ? 640 : innerWidth * 2;
      this.gap = (wide ? Math.min(150, this.n * 1.02) : Math.min(104, box.clientWidth * 0.25)) / this.r;
      this.place();
    }
    // Écart d'un ongle au centre ; au-delà de huit modèles, l'éventail tourne en rond.
    off(index, from = this.pos) {
      const { length } = this.list;
      const gap = index - from;
      return this.loop ? gap - Math.round(gap / length) * length : gap;
    }
    at(value) { const { length } = this.list; return this.loop ? ((Math.round(value) % length) + length) % length : bound(Math.round(value), 0, length - 1); }
    place() {
      if (!this.n) return;
      this.list.forEach((input, index) => {
        const li = input.closest('li');
        const gap = this.off(index);
        const angle = gap * this.gap * this.open;
        const seen = Math.abs(angle) * this.r < this.x + this.w * 1.5 && Math.abs(gap) < 7;
        li.style.opacity = seen ? 1 : 0;
        li.style.pointerEvents = seen ? '' : 'none';
        if (!seen) return;
        const near = Math.max(0, 1 - Math.abs(gap));
        const ease = near * near * (3 - 2 * near);
        const far = this.r - this.n * 0.61 - (this.wide ? 22 : 12);
        const x = this.x + Math.sin(angle) * far; const y = this.r - Math.cos(angle) * far;
        const tilt = angle * (180 / Math.PI) * (this.wide ? 1 : 1.9) + bound(this.speed * 1.4, -14, 14);
        li.style.transform = `translate(${x - this.w / 2}px, ${y - this.n / 2}px) rotate(${tilt}deg) scale(${0.84 + ease * 0.36})`;
        li.style.zIndex = near > 0.5 ? 2 : 1;
      });
      const front = this.list[this.at(this.pos)];
      if (front !== this.front) this.write(front, Math.sign(this.off(this.at(this.pos), this.list.indexOf(this.front))) || 1);
    }
    aim(index) { if (index < 0) return; this.goal = this.pos + this.off(index); this.turn(); }
    step(way) { this.goal = this.loop ? Math.round(this.goal) + way : bound(Math.round(this.goal) + way, 0, this.list.length - 1); this.turn(); }
    turn() {
      if (calm.matches) { this.pos = this.goal = this.at(this.goal); this.speed = 0; this.open = 1; this.place(); this.settle(); return; }
      if (this.frame) return;
      this.last = performance.now();
      this.frame = requestAnimationFrame((now) => this.spring(now));
    }
    spring(now) {
      const time = bound((now - this.last) / 1000, 0.001, 0.032);
      this.last = now;
      if (this.born) this.open = 1 - (1 - bound((now - this.born) / 1100, 0, 1)) ** 4;
      if (!this.held) { this.speed += ((this.goal - this.pos) * 150 - this.speed * 19) * time; this.pos += this.speed * time; }
      const rest = !this.held && Math.abs(this.goal - this.pos) < 0.002 && Math.abs(this.speed) < 0.02 && this.open > 0.9999;
      if (rest) { this.pos = this.goal = this.at(this.goal); this.speed = 0; }
      this.place();
      if (!this.held && Math.abs(this.goal - this.pos) < 0.12) this.settle();
      this.frame = rest || !this.isConnected ? 0 : requestAnimationFrame((next) => this.spring(next));
    }
    drag(area) {
      let from = null; let trail = [];
      area.addEventListener('pointerdown', (event) => { if (event.button || from) return; from = { id: event.pointerId, x: event.clientX, pos: this.pos }; this.moved = 0; trail = []; });
      area.addEventListener('pointermove', (event) => {
        if (from?.id !== event.pointerId) return;
        const gap = event.clientX - from.x;
        this.moved = Math.max(this.moved, Math.abs(gap));
        if (this.moved < 6) return;
        if (!this.held) { this.held = true; area.setPointerCapture(event.pointerId); this.fan.classList.add('is-held'); }
        let pos = from.pos - gap / (this.r * this.gap * 0.9);
        const end = this.list.length - 1;
        if (!this.loop) pos = pos < 0 ? pos * 0.35 : pos > end ? end + (pos - end) * 0.35 : pos;
        trail.push([event.timeStamp, pos]);
        trail = trail.filter(([time]) => event.timeStamp - time < 90);
        this.pos = pos;
        if (calm.matches) this.place(); else this.turn();
      });
      const drop = (event) => {
        if (from?.id !== event.pointerId) return;
        from = null;
        if (!this.held) return;
        this.held = false;
        this.fan.classList.remove('is-held');
        const [a, z] = [trail[0], trail.at(-1)];
        this.speed = a && z && z[0] > a[0] && event.timeStamp - z[0] < 80 ? bound((z[1] - a[1]) / (z[0] - a[0]) * 1000, -16, 16) : 0;
        const goal = Math.round(this.pos + this.speed * 0.16);
        this.goal = this.loop ? goal : bound(goal, 0, this.list.length - 1);
        this.turn();
      };
      area.addEventListener('pointerup', drop);
      area.addEventListener('pointercancel', drop);
    }
    // L'ongle est devant : il se pose sur la main.
    settle() {
      const input = this.list[this.at(this.goal)];
      input.checked = true;
      const { photo, name, large, small } = input.dataset;
      if (this.worn === input) return;
      const first = !this.worn;
      this.worn = input;
      if (photo && window.Pose) {
        const image = $('img', input.nextElementSibling);
        window.Pose.press(this.stage, photo, name, image);
        if (!first && !calm.matches) image.animate([{ scale: 1 }, { scale: 0.82, offset: 0.25 }, { scale: 1 }], { duration: 520, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
        [-1, 1].forEach((way) => { const next = this.list[this.at(this.goal + way)]; if (next?.dataset.photo) window.Pose.warm(next.dataset.photo); });
      } else this.paint(small, large, name);
    }
    write(input, way) {
      this.front = input;
      const { name, facts, price, url, variant, available, photo } = input.dataset;
      const [label, note, cost] = [$('.picker__name [data-name]', this), $('.picker__result [data-facts]', this), $('.picker__result [data-price]', this)];
      // Le nom court suffit : la forme et la longueur sont écrites dessous.
      const [short] = name.split(',');
      const changed = label.textContent !== short;
      label.textContent = short;
      this.dataset.photo = photo || '';
      note.textContent = facts ? facts[0].toUpperCase() + facts.slice(1) : '';
      cost.textContent = price;
      if (changed && way && !calm.matches) [label, note].forEach((node, index) => node.animate([{ transform: `translate(${way * 26}px, 90%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, delay: index * 50, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' }));
      $('[data-link]', this).href = url;
      $('[data-variant-input]', this).value = variant;
      const buy = $('[data-buy]', this);
      const out = available === 'false';
      buy.disabled = out || !variant;
      buy.textContent = out ? buy.dataset.tOut : buy.dataset.tAdd;
      showError(this, '');
    }
    async paint(small, large, alt) {
      this.wanted = large;
      if ($('.is-on', this.stage)?.currentSrc?.includes(large)) return;
      const ready = (src) => { const image = new Image(); image.src = src; return image.decode().then(() => image); };
      const full = ready(large);
      full.catch(() => {});
      // La petite photo est déjà chargée par la pastille : elle répond tout de suite.
      const first = await Promise.race([full, new Promise((done) => { setTimeout(done, 80); })]).catch(() => null) || await ready(small).catch(() => null);
      if (!first || this.wanted !== large) return;
      this.lay(first, alt);
      if (first.src !== new URL(large, location.href).href) {
        const image = await full.catch(() => null);
        if (image && this.wanted === large) this.lay(image, alt);
      }
    }
    lay(image, alt) {
      const before = $$('img', this.stage);
      image.alt = alt;
      this.stage.append(image);
      image.getBoundingClientRect();
      image.classList.add('is-on');
      before.forEach((old) => { old.alt = ''; });
      setTimeout(() => before.forEach((old) => old.remove()), 300);
    }
  });

  /* Options d'un produit : Shopify renvoie le bloc à jour pour la combinaison choisie */
  let shownPath = location.pathname;
  let followed = 0;
  define('product-info', class extends HTMLElement {
    connectedCallback() {
      this.addEventListener('change', (event) => { if (event.target.matches('[data-option-value]')) this.update(); });
      this.addEventListener('click', (event) => {
        const link = event.target.closest('[data-sibling], [data-try-link]');
        if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        if (!link.hasAttribute('aria-current')) this.swapProduct(link);
      });
      this.watchGallery();
      this.watchBuy();
    }
    disconnectedCallback() { this.buyWatch?.disconnect(); }
    watchGallery() {
      const gallery = $('[data-gallery]', this);
      const thumbs = $$('[data-thumb]', this);
      if (!gallery || thumbs.length < 2) return;
      const mark = () => {
        const index = Math.round(gallery.scrollLeft / gallery.clientWidth);
        thumbs.forEach((thumb, position) => (position === index ? thumb.setAttribute('aria-current', 'true') : thumb.removeAttribute('aria-current')));
      };
      gallery.addEventListener('scroll', mark, { passive: true });
      thumbs.forEach((thumb, index) => thumb.addEventListener('click', () => gallery.scrollTo({ left: index * gallery.clientWidth, behavior: calm.matches ? 'auto' : 'smooth' })));
    }
    // La barre d'achat remplace le bouton dès qu'il n'est plus à l'écran.
    watchBuy() {
      this.buyWatch?.disconnect();
      const button = $('.buy__submit', this);
      const bar = $('[data-buybar]', this);
      if (!button || !bar) return;
      // Après un changement d'option, la barre déjà affichée reste en place, sans rejouer son arrivée.
      if (document.body.classList.contains('has-buybar')) {
        bar.style.transition = 'none';
        bar.classList.add('is-on');
        bar.inert = false;
        requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = ''; }));
      }
      this.buyWatch = new IntersectionObserver(([entry]) => {
        const away = !entry.isIntersecting;
        bar.classList.toggle('is-on', away);
        bar.inert = !away;
        document.body.classList.toggle('has-buybar', away);
      });
      this.buyWatch.observe(button);
    }
    // Autre teinte : on remplace la fiche sur place, la main ne bouge pas.
    async swapProduct(link) {
      if (this.getAttribute('aria-busy') === 'true') return;
      this.setAttribute('aria-busy', 'true');
      try {
        const url = new URL(link.href);
        url.searchParams.set('section_id', this.dataset.section);
        const next = document.importNode($('product-info', await getHTML(url)), true);
        const hand = $('[data-hand]', next);
        const before = $('[data-hand] img', this);
        const photo = hand ? null : $('.gallery img', next);
        if (photo) {
          const image = new Image();
          image.sizes = photo.sizes; image.srcset = photo.srcset; image.src = photo.src;
          await image.decode().catch(() => {});
        }
        const ref = hand && $('img', hand)?.dataset.pose;
        const box = hand?.closest('.cutout');
        const name = hand && $('img', hand)?.alt;
        if (ref && before && window.Pose) {
          hand.replaceChildren(before.cloneNode());
          if (box) box.dataset.shade = before.dataset.pose;
        }
        const wide = $('dialog[open]', this);
        if (box) box.style.viewTransitionName = 'pose';
        this.replaceWith(next);
        if (ref && before && window.Pose) window.Pose.press(hand, ref, name, $('[data-sibling][aria-current] img', next));
        if (wide) scrollTo({ top: 0, behavior: 'instant' });
        history.pushState({ sibling: true }, '', link.href);
        shownPath = location.pathname;
        const title = $('h1', next).textContent.trim();
        document.title = `${title} – ${config.shop}`;
        announce(title);
        $('[data-sibling][aria-current]', next)?.focus({ preventScroll: true });
        syncFavorites();
        this.follow.call(next, link.href);
      } catch {
        location.href = link.href;
      }
    }
    // Plus bas dans la page, la pose et la boîte montrent aussi le nouveau modèle.
    follow(href) {
      const turn = (followed += 1);
      $$('[data-follow]').forEach(async (node) => {
        const url = new URL(href);
        url.searchParams.set('section_id', node.dataset.follow);
        const fresh = $('[data-follow]', await getHTML(url).catch(() => document.createElement('div')));
        if (fresh && node.isConnected && turn === followed) node.replaceWith(document.importNode(fresh, true));
      });
    }
    async update() {
      this.request?.abort();
      this.request = new AbortController();
      const block = $('[data-swap]', this);
      const submit = $('.buy__submit', block);
      const quantity = $('[name="quantity"]', block)?.value;
      block.setAttribute('aria-busy', 'true');
      submit.disabled = true;
      const url = new URL(this.dataset.url, location.origin);
      url.searchParams.set('option_values', $$('[data-option-value]:checked', this).map((input) => input.dataset.optionValue).join(','));
      url.searchParams.set('section_id', this.dataset.section);
      try {
        const page = await getHTML(url, this.request.signal);
        const source = $('[data-swap]', page);
        swap(block, source);
        block.dataset.variant = source.dataset.variant;
        this.watchBuy();
        if (quantity) $('[name="quantity"]', block).value = quantity;
        const photo = $('.quick__media', page);
        if (photo && $('.quick__media', this)) $('.quick__media', this).innerHTML = photo.innerHTML;
        this.showMedia(source.dataset.media);
        if (this.hasAttribute('data-history') && source.dataset.variant) {
          const address = new URL(location.href);
          address.searchParams.set('variant', source.dataset.variant);
          history.replaceState({}, '', address);
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
        // La variante affichée ne correspond plus au choix : l'ajout reste bloqué.
        showError(block, config.error);
      }
      block.removeAttribute('aria-busy');
    }
    showMedia(id) {
      const gallery = $('[data-gallery]', this);
      const item = id && gallery && $(`[data-media-id="${id}"]`, gallery);
      if (!item) return;
      if (gallery.scrollWidth > gallery.clientWidth) gallery.scrollTo({ left: item.offsetLeft - gallery.offsetLeft, behavior: calm.matches ? 'auto' : 'smooth' });
      else gallery.prepend(item);
    }
  });

  if ($('product-info[data-history]')) addEventListener('popstate', () => { if (location.pathname !== shownPath) location.reload(); });

  define('related-products', class extends HTMLElement {
    connectedCallback() {
      if (this.childElementCount) return;
      const observer = new IntersectionObserver(async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        try {
          const source = $('related-products', await getHTML(this.dataset.url));
          if (source?.childElementCount) { this.innerHTML = source.innerHTML; syncFavorites(); }
        } catch { /* section facultative */ }
      }, { rootMargin: '400px' });
      observer.observe(this);
    }
  });

  /* Filtres et tri */
  define('facet-results', class extends HTMLElement {
    connectedCallback() {
      const form = $('[data-facets]', this);
      form.addEventListener('submit', (event) => { event.preventDefault(); this.applyForm(form); });
      this.addEventListener('change', (event) => { if (event.target.form === form) this.applyForm(form); });
      this.addEventListener('click', (event) => {
        const view = event.target.closest('[data-view]');
        if (view) {
          $$('[data-view]', this).forEach((other) => other.setAttribute('aria-pressed', String(other === view)));
          this.classList.toggle('is-worn', view.dataset.view === 'worn');
          return;
        }
        const link = event.target.closest('.chips a');
        if (!link || event.metaKey || event.ctrlKey) return;
        event.preventDefault();
        this.load(new URL(link.href));
      });
      this.onPop = () => this.load(new URL(location.href), false);
      addEventListener('popstate', this.onPop);
    }
    disconnectedCallback() { removeEventListener('popstate', this.onPop); }
    applyForm(form) {
      const url = new URL(this.dataset.url, location.origin);
      new FormData(form).forEach((value, key) => { if (value !== '') url.searchParams.append(key, value); });
      this.load(url);
    }
    async load(url, push = true) {
      this.request?.abort();
      this.request = new AbortController();
      const results = $('[data-results]', this);
      const facets = $('[data-facets-body]', this);
      results.setAttribute('aria-busy', 'true');
      const source = new URL(url);
      source.searchParams.set('section_id', this.dataset.section);
      try {
        const page = await getHTML(source, this.request.signal);
        const open = new Map($$('details', facets).map((item) => [item.id, item.open]));
        swap(results, $('[data-results]', page));
        swap(facets, $('[data-facets-body]', page));
        $$('details', facets).forEach((item) => { if (open.has(item.id)) item.open = open.get(item.id); });
        if (push) history.pushState({}, '', url);
        results.removeAttribute('aria-busy');
      } catch (error) {
        if (error.name !== 'AbortError') location.href = url;
      }
    }
  });

  /* Suggestions de recherche */
  const search = $('[data-predictive]');
  if (search) {
    const input = $('input[type="search"]', search);
    const box = $('[data-predictive-results]');
    let timer; let request;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      request?.abort();
      const terms = input.value.trim();
      if (terms.length < 2) { box.replaceChildren(); return; }
      timer = setTimeout(async () => {
        request = new AbortController();
        const query = new URLSearchParams({ q: terms, 'resources[type]': 'product', 'resources[limit]': '4', section_id: 'predictive-search' });
        try {
          const page = await getHTML(`${config.search}?${query}`, request.signal);
          box.innerHTML = $('.shopify-section', page)?.innerHTML ?? page.body.innerHTML;
        } catch { /* la recherche complète reste disponible avec Entrée */ }
      }, 200);
    });
  }

  /* Calculateur de taille : la plus petite taille dont chaque capsule couvre l'ongle */
  define('size-calculator', class extends HTMLElement {
    connectedCallback() {
      const form = $('form', this);
      const fields = $$('[data-finger]', this);
      const result = $('[data-result]', this);
      const rows = $$('[data-size]', this);
      const number = (input) => Number(input.value.trim().replace(',', '.'));
      const text = (value) => String(value).replace('.', ',');
      const say = (title, detail) => {
        const strong = Object.assign(document.createElement('p'), { className: 'h3', textContent: title });
        const nodes = [strong];
        if (detail) nodes.push(Object.assign(document.createElement('p'), { className: 'muted', textContent: detail }));
        result.replaceChildren(...nodes);
      };
      const fill = (template, values) => Object.entries(values).reduce((out, [key, value]) => out.replace(`%${key}%`, value), template);
      const clear = () => { rows.forEach((row) => row.classList.remove('is-match')); result.replaceChildren(); };

      fields.forEach((field) => {
        const input = $('input', field);
        const nail = $('[data-nail]', field);
        const rest = nail.style.getPropertyValue('--w');
        input.addEventListener('input', () => {
          clear();
          input.removeAttribute('aria-invalid');
          const value = number(input);
          nail.style.setProperty('--w', value >= 4 && value <= 30 ? Math.min(1.7, value / 12) : rest);
        });
        form.addEventListener('reset', () => { nail.style.setProperty('--w', rest); input.removeAttribute('aria-invalid'); });
      });
      form.addEventListener('reset', clear);

      form.addEventListener('submit', (event) => {
        event.preventDefault();
        clear();
        const filled = fields.filter((field) => $('input', field).value.trim() !== '');
        const wrong = filled.filter((field) => { const value = number($('input', field)); return !(value >= 4 && value <= 30); });
        wrong.forEach((field) => $('input', field).setAttribute('aria-invalid', 'true'));
        if (!filled.length || wrong.length) {
          say(this.t('missing'));
          $('input', wrong[0] || fields[0]).focus();
          return;
        }
        const measures = filled.map((field) => ({ position: fields.indexOf(field), name: field.dataset.name, value: number($('input', field)) }));
        const width = (row, position) => Number($$('[data-width]', row)[position].dataset.width);
        // Pour chaque doigt, la première taille assez large. La plus grande des cinq l'emporte.
        const needs = measures.map((measure) => ({ ...measure, row: rows.findIndex((row) => width(row, measure.position) >= measure.value) }));
        const outside = needs.find((need) => need.row === -1);
        if (outside) {
          say(this.t('wide'), fill(this.t('wideText'), { finger: outside.name, value: text(outside.value) }));
          return;
        }
        const decider = needs.reduce((best, need) => (need.row > best.row ? need : best));
        rows[decider.row].classList.add('is-match');
        say(
          fill(this.t('result'), { size: rows[decider.row].dataset.size }),
          measures.length > 1 ? fill(this.t('decider'), { finger: decider.name.toLowerCase(), value: text(decider.value) }) : '',
        );
      });
    }
    t(key) { return $('[data-result]', this).dataset[`t${key[0].toUpperCase()}${key.slice(1)}`]; }
  });

  /* Éditeur de thème : montrer ce que l'on modifie */
  if (config.designMode) {
    document.addEventListener('shopify:block:select', (event) => {
      const rotator = event.target.closest('announcement-bar, hero-slideshow');
      if (rotator) rotator.go($$('[data-slide]', rotator).indexOf(event.target), true);
      const menu = event.target.closest('#menu');
      if (menu && !menu.open) menu.showModal();
      const more = event.target.closest('[data-panel]');
      if (more?.hidden) $('button', more.parentElement).click();
      if (event.target.matches('details')) event.target.open = true;
    });
    document.addEventListener('shopify:block:deselect', (event) => { event.target.closest('#menu')?.close(); });
    document.addEventListener('shopify:section:select', (event) => { if (event.detail.sectionId === 'cart-drawer') openDialog('panier'); });
    document.addEventListener('shopify:section:deselect', (event) => { if (event.detail.sectionId === 'cart-drawer') $('#panier')?.close(); });
    document.addEventListener('shopify:section:load', syncFavorites);
  }

  syncFavorites();
})();
