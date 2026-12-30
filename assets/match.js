/* Trouver ses ongles : chaque réponse change la main et réduit la rangée de modèles. */
(() => {
  if (customElements.get('nail-match')) return;
  const motion = document.documentElement.classList.contains('motion');
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const $ = (selector, scope) => scope.querySelector(selector);
  const $$ = (selector, scope) => [...scope.querySelectorAll(selector)];

  customElements.define('nail-match', class extends HTMLElement {
    connectedCallback() {
      if (this.steps) return;
      this.steps = $$('[data-ask]', this);
      this.pool = $('[data-pool]', this);
      this.nails = $$('[data-nail]', this);
      this.hand = $('[data-stage]', this);
      this.start = this.dataset.photo;
      this.at = 0;
      this.answers = [];
      this.addEventListener('click', (event) => {
        const answer = event.target.closest('[data-answer]');
        if (answer) { this.answer(answer); return; }
        if (event.target.closest('[data-back]')) { this.go(this.at - 1, -1); return; }
        if (event.target.closest('[data-restart]')) { this.go(0, -1); return; }
        const pick = event.target.closest('[data-choose]');
        if (pick) { this.choose(this.three[Number(pick.dataset.choose)]); return; }
        const lot = event.target.closest('[data-lot]');
        if (lot) window.Boutique.addItems(this.three.map((nail) => ({ id: Number(nail.dataset.variant), quantity: 1 })), lot, this);
      });
      this.count();
    }
    // Points d'un modèle pour une réponse : la meilleure étiquette compte.
    points(nail, answer) {
      const tags = nail.dataset.tags.split(' ');
      return (answer.dataset.score || '').split(' ').filter(Boolean).reduce((sum, rule) => {
        const [tag, value] = rule.split(':');
        return tags.includes(tag) ? sum + Number(value) : sum;
      }, 0);
    }
    // Les modèles encore en lice après les réponses données.
    remaining() {
      let list = this.nails.map((nail, order) => ({ nail, order, score: 0 }));
      this.answers.forEach((answer, index) => {
        if (!answer?.dataset.score) return;
        list.forEach((item) => { item.score += this.points(item.nail, answer); });
        list.sort((a, b) => b.score - a.score || a.order - b.order);
        const only = this.steps[index].dataset.keep === 'tag' ? list.filter((item) => this.points(item.nail, answer) > 0) : [];
        if (only.length >= 3) list = only;
        else if (index === this.steps.length - 2) list = list.slice(0, 3);
        else list = list.slice(0, Math.max(4, Math.ceil(list.length * 0.6)));
      });
      return (this.answers.length === this.steps.length - 1 ? list.slice(0, 3) : list).map((item) => item.nail);
    }
    answer(button) {
      if (this.wait) return;
      $$('[data-answer]', button.parentElement).forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      this.answers[this.at] = button;
      this.answers.length = this.at + 1;
      this.wait = true;
      setTimeout(() => { this.wait = false; this.go(this.at + 1, 1); }, motion ? 220 : 0);
    }
    go(next, way) {
      this.answers.length = Math.min(this.answers.length, next);
      const before = this.steps[this.at];
      const step = this.steps[next];
      const last = next === this.steps.length - 1;
      this.at = next;
      const left = this.remaining();
      const from = new Map(this.nails.map((nail) => [nail, $('img', nail).getBoundingClientRect()]));
      before.hidden = true;
      step.hidden = false;
      $$('[data-answer]', step).forEach((button) => { if (!button.dataset.tone) button.removeAttribute('aria-pressed'); });
      if (motion) [...step.children].forEach((node, index) => node.animate([{ opacity: 0, transform: `translateX(${way * 36}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, delay: index * 50, easing: EASE, fill: 'backwards' }));
      $('[data-back]', this).hidden = next === 0;
      const progress = $('[data-progress]', this);
      progress.hidden = last;
      progress.textContent = progress.dataset.t.replace('%n', next + 1);
      this.classList.toggle('is-done', last);
      if (last) this.finish(left, from); else this.thin(left, from);
      $('h3', step).focus({ preventScroll: true });
      const top = $('[data-top]', this).getBoundingClientRect().top;
      if (innerWidth < 990 && top > innerHeight * 0.75) this.scrollIntoView({ behavior: motion ? 'smooth' : 'auto' });
      const lead = next < 2 && !this.answers[1] ? null : left[0];
      if (last) this.choose(left[0]);
      else this.pose(lead ? lead.dataset.photo : this.start, lead?.dataset.name || '', lead);
    }
    pose(ref, name, from) {
      if (this.dataset.photo === ref) return;
      this.dataset.photo = ref;
      window.Pose?.press(this.hand, ref, name, from && $('img', from));
    }
    count() {
      const node = $('[data-left]', this);
      node.textContent = node.dataset.t.replace('%n', this.nails.filter((nail) => !nail.hidden).length);
    }
    // Les modèles écartés tombent, les autres se resserrent.
    thin(left, from) {
      const shown = this.nails.filter((nail) => !nail.hidden);
      const box = this.pool.getBoundingClientRect();
      const drops = motion ? shown.filter((nail) => !left.includes(nail)).map((nail) => {
        const rect = from.get(nail);
        const ghost = $('img', nail).cloneNode();
        ghost.className = 'match__ghost'; ghost.alt = '';
        Object.assign(ghost.style, { left: `${rect.left - box.left}px`, top: `${nail.offsetTop}px`, width: `${rect.width}px`, height: `${rect.height}px` });
        return ghost;
      }) : [];
      this.nails.forEach((nail) => { nail.hidden = !left.includes(nail); });
      left.forEach((nail) => this.pool.append(nail));
      this.pool.append(...drops);
      drops.forEach((ghost, index) => {
        const end = () => ghost.remove();
        ghost.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(90px) rotate(${index % 2 ? 24 : -20}deg)` }], { duration: 460, delay: index * 14, easing: 'cubic-bezier(0.4, 0, 0.8, 0.6)', fill: 'forwards' }).finished.then(end, end);
      });
      if (motion) left.forEach((nail, index) => {
        const old = from.get(nail); const now = $('img', nail).getBoundingClientRect();
        if (!old.width) { nail.animate([{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: index * 12, easing: EASE, fill: 'backwards' }); return; }
        const shift = [old.left - now.left, old.width ? (index * 0) + (old.top - now.top) : 0];
        if (Math.abs(shift[1]) > 300) shift[1] = 0;
        nail.animate([{ transform: `translate(${shift[0]}px, ${shift[1]}px)` }, { transform: 'none' }], { duration: 560, delay: 120, easing: EASE, fill: 'backwards' });
      });
      this.count();
    }
    // Les trois retenus grandissent depuis leur place dans la rangée.
    finish(left, from) {
      this.three = left;
      const list = $('[data-three]', this);
      list.replaceChildren(...left.map((nail, index) => {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'match__card'; button.dataset.choose = index; button.dataset.shade = nail.dataset.photo;
        const image = $('img', nail).cloneNode();
        image.loading = 'eager'; image.alt = '';
        const name = document.createElement('span');
        [name.textContent] = nail.dataset.name.split(',');
        button.append(image, name);
        item.append(button);
        return item;
      }));
      if (motion) $$('img', list).forEach((image, index) => {
        const old = from.get(left[index]); const now = image.getBoundingClientRect();
        if (!old.width || !now.width) return;
        image.animate([{ transform: `translate(${old.left + old.width / 2 - now.left - now.width / 2}px, ${old.top + old.height / 2 - now.top - now.height / 2}px) scale(${old.height / now.height})` }, { transform: 'none' }], { duration: 760, delay: index * 90, easing: EASE, fill: 'backwards' });
      });
      window.Pose?.warm(left[1].dataset.photo);
      window.Pose?.warm(left[2].dataset.photo);
    }
    choose(nail) {
      const { name, price, url, variant, photo } = nail.dataset;
      const why = [...new Set(this.answers.flatMap((answer) => {
        if (!answer.dataset.why || this.points(nail, answer) <= 0) return [];
        return [answer.dataset.why];
      }))];
      const title = $('[data-name]', this); const cost = $('[data-price]', this);
      if (title.textContent !== name) window.Pose?.roll([title, cost]);
      title.textContent = name;
      cost.textContent = price;
      $('[data-why-list]', this).textContent = why.join(' ');
      $('[data-link]', this).href = url;
      $('[data-variant-input]', this).value = variant;
      $('[data-error]', this).hidden = true;
      $$('[data-choose]', this).forEach((button) => button.setAttribute('aria-pressed', String(this.three[Number(button.dataset.choose)] === nail)));
      this.pose(photo, name, $(`[data-choose="${this.three.indexOf(nail)}"]`, this) || nail);
    }
  });
})();
