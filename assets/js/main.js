/* =========================================================
   L'Hair d'Aujourd'hui — Animations
   GSAP 3 + ScrollTrigger + SplitText, défilement doux Lenis
   ========================================================= */
(() => {
  'use strict';

  const html = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Sans GSAP : on affiche tout, sans animation.
  const fail = () => {
    html.classList.remove('js', 'is-ready');
    html.classList.add('no-js');
  };
  if (!window.gsap || !window.ScrollTrigger) { fail(); return; }

  gsap.registerPlugin(ScrollTrigger);
  const hasSplit = !!window.SplitText;
  if (hasSplit) gsap.registerPlugin(SplitText);

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE_POINTER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);

  /* ---------- Défilement doux ---------- */
  let lenis = null;
  if (!REDUCED && window.Lenis) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Utilitaires ---------- */
  const splitLines = (el) => {
    if (!hasSplit) return { lines: [el], revert() {} };
    const s = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'line' });
    return { lines: s.lines, revert: () => s.revert() };
  };

  // Décalage pour les ancres quand une sous-navigation collante est présente
  const anchorOffset = () => {
    const sub = $('.subnav');
    return sub ? -(sub.offsetHeight + 28) : 0;
  };
  const scrollToTarget = (target, immediate = false) => {
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.6, offset: anchorOffset(), immediate, force: true });
    } else {
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY + anchorOffset(),
        behavior: immediate || REDUCED ? 'auto' : 'smooth',
      });
    }
  };

  /* ---------- Boutons : libellé roulant ---------- */
  function setupButtons() {
    $$('.btn__label').forEach((label) => {
      const text = label.textContent.trim();
      const roll = document.createElement('span');
      roll.className = 'btn__roll';
      const inner = document.createElement('span');
      inner.textContent = text;
      inner.setAttribute('data-t', text);
      roll.appendChild(inner);
      label.textContent = '';
      label.appendChild(roll);
    });
  }

  /* =========================================================
     INTRO — flip-book de photos puis ouverture plein écran
     ========================================================= */
  function intro(onDone) {
    const hero = $('.hero');
    const frame = $('.hero__frame');
    const media = $('.hero__media');
    const img = $('.hero__img');
    const flips = $$('.hero__flip img');
    const scrim = $('.hero__scrim');
    const introEl = $('.intro');
    const wl = $('.intro__word--l');
    const wr = $('.intro__word--r');
    const num = $('.intro__num');
    const count = $('.intro__count');
    const meta = $('.intro__meta');
    const content = $('.hero__content');
    const bar = $('.hero__bar');
    const title = $('.hero__title');

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const fr = frame.getBoundingClientRect();
    const cw = vw > 900 ? gsap.utils.clamp(200, 300, vw * 0.2) : Math.min(vw * 0.56, 250);
    const ch = cw * 1.3;
    hero.style.setProperty('--cw', `${cw}px`);
    hero.style.setProperty('--ch', `${ch}px`);

    const cx = vw / 2 - fr.left;
    const cy = vh / 2 - fr.top;
    const clip = (t, r, b, l, rad = 20) => `inset(${t}px ${r}px ${b}px ${l}px round ${rad}px)`;
    const cardClip = clip(cy - ch / 2, fr.width - (cx + cw / 2), fr.height - (cy + ch / 2), cx - cw / 2);

    // État de départ
    gsap.set(media, { clipPath: clip(cy, fr.width - cx, fr.height - cy, cx) });
    gsap.set(scrim, { opacity: 0 });
    gsap.set(img, { scale: 1.35 });
    gsap.set(flips, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.25 });

    let chars = [wl, wr];
    if (hasSplit) chars = new SplitText([wl, wr], { type: 'chars' }).chars;
    gsap.set(chars, { yPercent: 115 });
    gsap.set([count, meta], { autoAlpha: 0, y: 12 });

    const titleSplit = splitLines(title);
    const kicker = $$('.hero__kicker > *');
    const lead = $('.hero__lead');
    const ctas = $$('.hero__ctas > *');
    const barItems = $$('.hero__bar > *');

    const counter = { v: 0 };
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    // 1. la carte photo s'ouvre au centre
    tl.to(media, { clipPath: cardClip, duration: 1.2, ease: 'expo.inOut' }, 0.15)
      .to(chars, { yPercent: 0, duration: 1.1, stagger: 0.035 }, 0.45)
      .to([count, meta], { autoAlpha: 1, y: 0, duration: 0.8 }, 0.5)
      .to(counter, {
        v: 100,
        duration: 2.2,
        ease: 'power2.inOut',
        onUpdate: () => { num.textContent = String(Math.round(counter.v)).padStart(3, '0'); },
      }, 0.3);

    // 2. flip-book de photos dans la carte
    flips.forEach((f, i) => {
      tl.to(f, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.75, ease: 'expo.inOut' }, 0.8 + i * 0.3);
    });
    tl.addLabel('wipe', 0.8 + flips.length * 0.3 + 0.35);
    tl.to(flips, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'expo.inOut' }, 'wipe');

    // 3. ouverture plein cadre
    tl.addLabel('expand', 'wipe+=0.45')
      .to(media, { clipPath: clip(0, 0, 0, 0), duration: 1.5, ease: 'expo.inOut' }, 'expand')
      .to(img, { scale: 1, duration: 1.9, ease: 'expo.inOut' }, 'expand')
      .to(wl, { xPercent: -35, autoAlpha: 0, duration: 1.1, ease: 'expo.inOut' }, 'expand')
      .to(wr, { xPercent: 35, autoAlpha: 0, duration: 1.1, ease: 'expo.inOut' }, 'expand')
      .to([count, meta], { autoAlpha: 0, y: 12, duration: 0.5, ease: 'power2.in' }, 'expand')
      .to(scrim, { opacity: 1, duration: 1.2, ease: 'power2.out' }, 'expand+=0.6')
      .set([content, bar], { visibility: 'visible' }, 'expand+=0.8')
      .from(titleSplit.lines, { yPercent: 110, duration: 1.3, stagger: 0.12 }, 'expand+=0.85')
      .from(kicker, { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08 }, 'expand+=0.95')
      .from(lead, { y: 24, autoAlpha: 0, duration: 1 }, 'expand+=1.1')
      .from(ctas, { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08 }, 'expand+=1.2')
      .from(barItems, { y: 16, autoAlpha: 0, duration: 0.9, stagger: 0.06 }, 'expand+=1.3')
      .add(() => html.classList.add('is-ready'), 'expand+=0.9')
      .add(() => {
        introEl.style.display = 'none';
        onDone();
      }, 'expand+=1.3')
      .add(() => titleSplit.revert());

    // Un clic pendant l'intro l'accélère
    const skip = () => tl.timeScale(3);
    window.addEventListener('pointerdown', skip, { once: true });
    window.addEventListener('keydown', skip, { once: true });
  }

  function skipIntro(onDone) {
    gsap.set('.hero__media', { clipPath: 'inset(0px 0px 0px 0px round 20px)' });
    gsap.set('.hero__flip', { display: 'none' });
    gsap.set(['.hero__content', '.hero__bar'], { visibility: 'visible' });
    $('.intro').style.display = 'none';
    html.classList.add('is-ready');
    onDone();
  }

  /* ---------- Hero : sortie au scroll ---------- */
  function heroScroll() {
    if (REDUCED || !$('.hero')) return;
    gsap.timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    })
      .to('.hero__frame', { scale: 0.92, ease: 'none' }, 0)
      .to('.hero__img', { yPercent: 12, ease: 'none' }, 0)
      .fromTo('.hero__content', { y: 0, opacity: 1 }, { y: -140, opacity: 0, ease: 'none' }, 0)
      .to('.hero__bar', { opacity: 0, ease: 'none', duration: 0.35 }, 0);
  }

  /* =========================================================
     SECTIONS ÉPINGLÉES (à créer en premier, dans l'ordre de la page)
     ========================================================= */
  function servicesHorizontal(mm) {
    if (!$('.services__pin')) return;
    mm.add({ isDesktop: '(min-width: 901px)', isMobile: '(max-width: 900px)' }, (ctx) => {
      const { isDesktop } = ctx.conditions;
      const pin = $('.services__pin');
      const track = $('.services__track');
      const introBlock = $('.services__intro');
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      // Desktop : la section occupe l'écran. Mobile : on épingle quand le bas de la
      // section (les cartes) arrive en bas de l'écran, le titre restant au-dessus.
      const start = isDesktop ? 'top top' : 'bottom bottom';

      const move = gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: pin,
          start,
          end: () => `+=${dist()}`,
          pin: true,
          scrub: isDesktop ? 1 : 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      if (isDesktop) {
        // Le texte d'intro s'efface quand les cartes arrivent dessus
        gsap.to(introBlock, {
          xPercent: -25,
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: pin,
            start: 'top top',
            end: () => `+=${introBlock.offsetWidth + 40}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        gsap.to('.services__bar span', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: pin, start: 'top top', end: () => `+=${dist()}`, scrub: true, invalidateOnRefresh: true },
        });
      }

      // Cartes : bascule à l'entrée + parallaxe interne des photos
      $$('.scard', track).forEach((card) => {
        gsap.from(card, {
          rotate: 4,
          yPercent: 10,
          transformOrigin: '0% 100%',
          ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: move, start: 'left 105%', end: 'left 55%', scrub: true },
        });
        const im = $('.scard__media img', card);
        if (im) {
          gsap.fromTo(im, { xPercent: -7, scale: 1.18 }, {
            xPercent: 7,
            scale: 1.18,
            ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: move, start: 'left right', end: 'right left', scrub: true },
          });
        }
      });
    });
  }

  function naturelPin() {
    const pin = $('.naturel__pin');
    if (!pin) return;
    const media = $('.naturel__media');
    const img = $('img', media);
    const w1 = $('.naturel__w1');
    const w2 = $('.naturel__w2');
    const card = $('.naturel__card');
    const scrim = $('.naturel__scrim');

    const cardClip = () => {
      const w = media.offsetWidth;
      const h = media.offsetHeight;
      const cw = window.innerWidth > 900 ? Math.min(w * 0.28, 380) : w * 0.6;
      const chh = Math.min(h * 0.34, 340);
      pin.style.setProperty('--nh', `${chh}px`);
      const t = (h - chh) / 2;
      const l = (w - cw) / 2;
      return `inset(${t}px ${l}px ${t}px ${l}px round 20px)`;
    };
    cardClip();

    gsap.timeline({
      scrollTrigger: {
        trigger: pin,
        start: 'top top',
        end: '+=170%',
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true,
        anticipatePin: 1,
      },
    })
      .fromTo(media, { clipPath: () => cardClip() }, { clipPath: 'inset(0px 0px 0px 0px round 20px)', ease: 'power2.inOut', duration: 1 }, 0)
      .fromTo(img, { scale: 1.35 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
      .to(w1, { xPercent: -16, yPercent: -70, opacity: 0, ease: 'power1.in', duration: 0.7 }, 0)
      .to(w2, { xPercent: 16, yPercent: 70, opacity: 0, ease: 'power1.in', duration: 0.7 }, 0)
      .fromTo(scrim, { opacity: 0 }, { opacity: 0.35, duration: 0.4 }, 0.6)
      .fromTo(card, { yPercent: 30, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: 'power3.out' }, 0.75)
      .to({}, { duration: 0.35 });
  }

  /* =========================================================
     RÉVÉLATIONS & PARALLAXES
     ========================================================= */
  function ticker() {
    const track = $('.ticker__track');
    if (!track) return;
    const group = $('.ticker__group');
    const clone = group.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
    if (REDUCED) return;

    const loop = gsap.to(track, { xPercent: -50, duration: 32, ease: 'none', repeat: -1 });
    loop.totalTime(loop.duration() * 200);

    let dir = 1;
    let boost = 0;
    ScrollTrigger.create({
      trigger: '.ticker',
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        dir = self.direction;
        boost = Math.min(Math.abs(self.getVelocity()) / 250, 7);
      },
    });
    gsap.ticker.add(() => {
      boost *= 0.94;
      const target = dir * (1 + boost);
      loop.timeScale(loop.timeScale() + (target - loop.timeScale()) * 0.08);
    });

    $$('.ticker__star').forEach((s) => gsap.to(s, { rotate: 360, duration: 8, repeat: -1, ease: 'none' }));
  }

  function statement() {
    $$('.statement').forEach((st) => {
      if (hasSplit) {
        const words = new SplitText(st, { type: 'words' }).words;
        gsap.fromTo(words, { opacity: 0.12 }, {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: st, start: 'top 80%', end: 'bottom 45%', scrub: true },
        });
      }
      const pills = $$('.pill-img', st);
      if (pills.length) {
        gsap.from(pills, {
          width: 0,
          marginInline: 0,
          ease: 'none',
          stagger: 0.3,
          scrollTrigger: { trigger: st, start: 'top 75%', end: 'center 50%', scrub: true },
        });
      }
    });
  }

  /* ---------- En-tête des pages intérieures ---------- */
  function pageHero(onDone) {
    const ph = $('.phero');
    const title = $('.phero__title');
    const items = $$('.phero__head > *:not(.phero__title)');
    const media = $('.phero__media');
    const img = media && $('img', media);
    gsap.set([title, ...items], { visibility: 'visible' });
    const s = splitLines(title);

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => { s.revert(); } });
    tl.add(() => html.classList.add('is-ready'), 0)
      .from(s.lines, { yPercent: 110, duration: 1.4, stagger: 0.1 }, 0.15)
      .from(items, { y: 30, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.45);
    if (media) {
      tl.fromTo(media, { clipPath: 'inset(100% 6% 0% 6% round 20px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.6, ease: 'expo.inOut',
      }, 0.35)
        .from(img, { scale: 1.35, duration: 2.2 }, 0.35);
      if (!REDUCED) {
        gsap.fromTo(img, { yPercent: -6 }, {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: { trigger: media, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      }
    }
    if (!REDUCED && ph) {
      gsap.to('.phero__head', {
        y: -80,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: { trigger: ph, start: 'top top', end: 'bottom top', scrub: true },
      });
    }
    onDone();
  }

  /* ---------- Cartes empilées (À propos) ---------- */
  function stackCards() {
    const cards = $$('.stack__card');
    if (cards.length < 2 || REDUCED) return;
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      gsap.to(card, {
        scale: 0.92,
        ease: 'none',
        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 25%', scrub: true },
      });
    });
  }

  /* ---------- Bandeaux de photos ---------- */
  function imgMarquee() {
    $$('.photo-row').forEach((row) => {
      const dir = row.dataset.dir === 'right' ? 1 : -1;
      gsap.fromTo(row, { xPercent: dir === -1 ? 0 : -25 }, {
        xPercent: dir === -1 ? -25 : 0,
        ease: 'none',
        scrollTrigger: { trigger: row.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  }

  /* ---------- Sous-navigation (Services) ---------- */
  function subnav() {
    const bar = $('.subnav');
    if (!bar) return;
    const links = $$('a[href^="#"]', bar);
    const inner = $('.subnav__inner', bar);
    links.forEach((a) => {
      const target = $(a.getAttribute('href'));
      if (!target) return;
      ScrollTrigger.create({
        trigger: target,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: (self) => {
          if (!self.isActive) return;
          links.forEach((l) => l.classList.toggle('is-active', l === a));
          inner.scrollTo({ left: a.offsetLeft - 24, behavior: 'smooth' });
        },
      });
    });
  }

  function reveals() {
    // Titres : lignes masquées
    $$('[data-lines]').forEach((el) => {
      const s = splitLines(el);
      gsap.from(s.lines, {
        yPercent: 110,
        duration: 1.25,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        onComplete: s.revert,
      });
    });

    // Apparitions génériques
    gsap.set('[data-reveal]', { y: 40, autoAlpha: 0 });
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 90%',
      once: true,
      onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
    });

    // Images : rideau + zoom
    $$('.media-reveal').forEach((m) => {
      const st = { trigger: m, start: 'top 85%', once: true };
      gsap.fromTo(m, { clipPath: 'inset(100% 0% 0% 0% round 20px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: st,
      });
      const im = $(':scope > img', m);
      if (im) gsap.from(im, { scale: 1.3, duration: 2, ease: 'expo.out', scrollTrigger: st });
    });

    // Parallaxe interne
    if (!REDUCED) {
      $$('[data-parallax]').forEach((im) => {
        const a = parseFloat(im.dataset.parallax) || 10;
        gsap.fromTo(im, { yPercent: -a / 2 }, {
          yPercent: a / 2,
          ease: 'none',
          scrollTrigger: { trigger: im.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
    }

    // Compteurs
    $$('[data-count]').forEach((el) => {
      const end = parseFloat(el.dataset.count);
      const o = { v: 0 };
      el.textContent = '0';
      gsap.to(o, {
        v: end,
        duration: 1.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: () => { el.textContent = Math.round(o.v); },
      });
    });
  }

  function spa() {
    if (!$('.spa__panel')) return;
    if (!REDUCED) {
      gsap.fromTo('.spa__panel', { clipPath: 'inset(0% 4% 0% 4% round 56px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 20px)',
        ease: 'none',
        scrollTrigger: { trigger: '.spa', start: 'top bottom', end: 'top 20%', scrub: true },
      });
    }
    gsap.from('.el', {
      rotateX: -75,
      y: 60,
      opacity: 0,
      duration: 1.4,
      ease: 'expo.out',
      stagger: 0.12,
      scrollTrigger: { trigger: '.elements', start: 'top 85%', once: true },
    });
  }

  function galerie() {
    if (REDUCED) return;
    $$('.galerie__col').forEach((col) => {
      const s = parseFloat(col.dataset.speed) || 0;
      gsap.fromTo(col, { yPercent: -s / 2 }, {
        yPercent: s / 2,
        ease: 'none',
        scrollTrigger: { trigger: '.galerie__cols', start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
    $$('.galerie__col img').forEach((im) => {
      gsap.from(im, {
        scale: 0.88,
        opacity: 0,
        duration: 1.3,
        ease: 'expo.out',
        scrollTrigger: { trigger: im, start: 'top 95%', once: true },
      });
    });
  }

  /* ---------- Tarifs : onglets du carnet ---------- */
  function hours() {
    $$('.hours').forEach((list) => {
      gsap.from($$('li i', list), {
        scaleX: 0, duration: 1.2, ease: 'expo.inOut', stagger: 0.08,
        scrollTrigger: { trigger: list, start: 'top 90%', once: true },
      });
    });
  }

  function ledger() {
    if (!$('.ledger')) return;
    const tabs = $$('.ledger__tab');
    const animateRows = (panel) => {
      const rows = $$('li', panel);
      gsap.fromTo(rows, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.045, overwrite: true });
      gsap.fromTo($$('li i', panel), { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'expo.inOut', stagger: 0.045, overwrite: true });
    };

    const first = $('.ledger__panel:not([hidden])');
    gsap.set($$('li', first), { opacity: 0 });
    ScrollTrigger.create({ trigger: '.ledger', start: 'top 78%', once: true, onEnter: () => animateRows(first) });

    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        $(`#${t.getAttribute('aria-controls')}`).hidden = !on;
      });
      animateRows($(`#${tab.getAttribute('aria-controls')}`));
      ScrollTrigger.refresh();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        next.focus();
        select(next);
      });
    });
  }

  /* ---------- Footer : signature géante ---------- */
  function footerBrand() {
    const wrap = $('.footer__brand');
    if (!wrap) return;
    const span = $('span', wrap);
    // Découpe d'abord, mesure ensuite : la largeur réelle inclut les lettres isolées.
    const chars = hasSplit ? new SplitText(span, { type: 'chars' }).chars : null;
    const fit = () => {
      wrap.style.fontSize = '100px';
      const avail = wrap.clientWidth * 0.95;
      wrap.style.fontSize = `${(100 * avail) / span.getBoundingClientRect().width}px`;
    };
    fit();
    window.addEventListener('resize', fit);
    if (chars) {
      gsap.from(chars, {
        yPercent: 105,
        duration: 1.3,
        ease: 'expo.out',
        stagger: 0.035,
        scrollTrigger: { trigger: wrap, start: 'top 98%', once: true },
      });
    }
  }

  /* =========================================================
     INTERFACE : nav, menu, curseur, magnétisme, ancres
     ========================================================= */
  let menuOpen = false;

  function navigation() {
    const nav = $('.nav');
    const progress = $('.nav__progress');
    const fab = $('.fab');
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();
        const hide = !menuOpen && self.direction === 1 && y > window.innerHeight * 0.5;
        nav.classList.toggle('is-hidden', hide);
        html.classList.toggle('nav-hidden', hide);
        gsap.set(progress, { scaleX: self.progress });
        fab.classList.toggle('is-visible', y > window.innerHeight * 0.7);
      },
    });

    const burger = $('.nav__burger');
    const menu = $('.menu');
    const toggle = (open = !menuOpen) => {
      menuOpen = open;
      html.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      menu.setAttribute('aria-hidden', String(!open));
      nav.classList.remove('is-hidden');
      if (open) {
        lenis && lenis.stop();
        gsap.timeline()
          .set(menu, { visibility: 'visible' })
          .to(menu, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.inOut' })
          .fromTo('.menu__links a span', { yPercent: 110 }, { yPercent: 0, stagger: 0.06, duration: 0.9, ease: 'expo.out' }, 0.35)
          .fromTo('.menu__foot', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, 0.55);
      } else {
        lenis && lenis.start();
        gsap.to(menu, {
          clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'expo.inOut',
          onComplete: () => gsap.set(menu, { visibility: 'hidden' }),
        });
      }
    };
    burger.addEventListener('click', () => toggle());
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) toggle(false); });
    $$('.menu a').forEach((a) => a.addEventListener('click', () => toggle(false)));

    // Ancres internes
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (id.length < 2) return;
        const target = $(id);
        if (!target) return;
        e.preventDefault();
        scrollToTarget(target);
      });
    });
  }

  function cursor() {
    if (!FINE_POINTER) return;
    const cur = $('.cursor');
    const label = $('.cursor__label');
    const xTo = gsap.quickTo(cur, 'x', { duration: 0.5, ease: 'power3' });
    const yTo = gsap.quickTo(cur, 'y', { duration: 0.5, ease: 'power3' });
    window.addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); });
    $$('[data-cursor]').forEach((el) => {
      el.addEventListener('pointerenter', (e) => {
        if (window.innerWidth <= 900) return;
        gsap.set(cur, { x: e.clientX, y: e.clientY });
        label.textContent = el.dataset.cursor;
        gsap.to(cur, { scale: 1, duration: 0.5, ease: 'expo.out' });
      });
      el.addEventListener('pointerleave', () => gsap.to(cur, { scale: 0, duration: 0.4, ease: 'expo.out' }));
    });
  }

  function magnetic() {
    if (!FINE_POINTER || REDUCED) return;
    $$('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.45)' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.45)' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.22);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.32);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  /* =========================================================
     INIT
     ========================================================= */
  function init() {
    setupButtons();
    lenis && lenis.stop();

    const mm = gsap.matchMedia();
    // Les épinglages d'abord, dans l'ordre de la page
    servicesHorizontal(mm);
    naturelPin();

    ticker();
    statement();
    reveals();
    stackCards();
    imgMarquee();
    spa();
    galerie();
    ledger();
    hours();
    subnav();
    footerBrand();
    navigation();
    cursor();
    magnetic();

    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    const ready = () => {
      lenis && lenis.start();
      heroScroll();
      ScrollTrigger.refresh();
      if (location.hash) {
        let t = null;
        try { t = $(decodeURIComponent(location.hash)); } catch (e) { t = null; }
        if (t) scrollToTarget(t, true);
      }
    };

    if (!$('.hero')) pageHero(ready);
    else if (REDUCED || location.hash) skipIntro(ready);
    else intro(ready);
  }

  const start = () => {
    try {
      init();
    } catch (err) {
      console.error(err);
      gsap.set(['.hero__media', '.hero__content', '.hero__bar', '[data-reveal]', '.phero__head > *'], { clearProps: 'all' });
      fail();
    }
  };

  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 2500))]).then(start);
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
