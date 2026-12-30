/* Pose Chérie : composer un lot de 3, 4 ou 6 sets. */
customElements.define('lot-builder', class extends HTMLElement {
  connectedCallback() {
    const $ = (selector) => this.querySelector(selector);
    const $$ = (selector) => [...this.querySelectorAll(selector)];
    const [three, four, six] = this.dataset.off.split(',').map(Number);
    const off = { 3: three, 4: four, 6: six };
    const money = new Intl.NumberFormat(document.documentElement.lang || 'fr', { style: 'currency', currency: this.dataset.currency || 'EUR' });
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const say = (text) => { const node = document.querySelector('[data-status]'); if (node) node.textContent = text; };
    const slots = $$('[data-slot]');
    const empty = slots[0].innerHTML;
    const picks = $$('[data-pick]');
    const submit = $('[data-submit]');
    const error = $('[data-error]');
    let size = Number($('[data-tier]:checked').value);
    let chosen = [];

    const draw = (fresh) => {
      slots.forEach((slot, index) => {
        slot.parentElement.hidden = index >= size;
        const pick = chosen[index];
        slot.disabled = !pick;
        slot.classList.toggle('is-full', Boolean(pick));
        if (slot.dataset.holds !== (pick?.dataset.pick || '')) {
          slot.dataset.holds = pick?.dataset.pick || '';
          if (pick) slot.replaceChildren(pick.querySelector('.pack, img').cloneNode(true));
          else slot.innerHTML = empty;
        }
        slot.setAttribute('aria-label', pick ? this.dataset.tRemove.replace('%p%', pick.dataset.name) : this.dataset.tEmpty.replace('%n%', index + 1));
        if (index === fresh && !calm.matches) slot.firstElementChild.animate([{ opacity: 0, transform: 'translateY(-24px) scale(1.06)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      });
      picks.forEach((pick) => {
        const count = chosen.filter((item) => item === pick).length;
        const badge = pick.querySelector('[data-count]');
        badge.hidden = count === 0;
        badge.textContent = count;
        pick.classList.toggle('is-picked', count > 0);
      });
      const left = size - chosen.length;
      const full = chosen.reduce((sum, pick) => sum + Number(pick.dataset.price), 0);
      const now = Math.round(full * (100 - off[size]) / 100);
      $('[data-progress]').textContent = this.dataset.tProgress.replace('%n%', chosen.length).replace('%m%', size);
      const total = $('[data-total]');
      total.replaceChildren();
      if (chosen.length) {
        total.append(Object.assign(document.createElement('strong'), { textContent: money.format(now / 100) }));
        if (now < full) total.append(' ', Object.assign(document.createElement('s'), { textContent: money.format(full / 100) }));
      }
      submit.setAttribute('aria-disabled', String(left > 0));
      submit.textContent = left === 0 ? this.dataset.tAdd : left === 1 ? this.dataset.tChooseOne : this.dataset.tChoose.replace('%n%', left);
      this.classList.toggle('is-complete', left === 0);
      error.hidden = true;
    };

    this.addEventListener('change', (event) => {
      if (!event.target.matches('[data-tier]')) return;
      size = Number(event.target.value);
      const extra = chosen.length > size;
      chosen = chosen.slice(0, size);
      draw();
      if (extra) say(this.dataset.tTrimmed);
    });
    this.addEventListener('click', async (event) => {
      const pick = event.target.closest('[data-pick]');
      if (pick) {
        if (chosen.length >= size) { error.textContent = this.dataset.tFull; error.hidden = false; return; }
        chosen.push(pick);
        draw(chosen.length - 1);
        say($('[data-progress]').textContent);
        return;
      }
      const slot = event.target.closest('[data-slot]');
      if (slot) {
        chosen.splice(slots.indexOf(slot), 1);
        draw();
        (slots.find((item) => !item.disabled) || picks[0])?.focus({ preventScroll: true });
        return;
      }
      const tab = event.target.closest('[data-shape-tab]');
      if (tab) {
        $$('[data-shape-tab]').forEach((other) => other.setAttribute('aria-pressed', String(other === tab)));
        picks.forEach((item) => { const line = item.closest('li'); line.hidden = tab.dataset.shapeTab !== '' && line.dataset.shape !== tab.dataset.shapeTab; });
        return;
      }
      if (event.target.closest('[data-submit]')) {
        if (chosen.length < size) { $('.lot__pick').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' }); return; }
        const items = [...new Set(chosen)].map((item) => ({ id: Number(item.dataset.pick), quantity: chosen.filter((other) => other === item).length }));
        if (await window.Boutique.addItems(items, submit, this)) { chosen = []; draw(); }
      }
    });
    draw();
  }
});
