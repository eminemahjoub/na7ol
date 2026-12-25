// Bee Clean — navigation : en-tête, lien actif, menu mobile

const HEADER_SOLID_AT = 24;

export function init() {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('[data-nav-toggle]');
  const mobileNav = document.querySelector('[data-mobile-nav]');
  const navLinks = [...document.querySelectorAll('.nav__list a, .mobile-nav__list a')];

  /* — En-tête posé après le hero — */
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-solid', window.scrollY > HEADER_SOLID_AT);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* — Menu mobile — */
  if (toggle && mobileNav) {
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      header?.classList.toggle('is-menu-open', open);
      if (open) {
        mobileNav.inert = false;
        mobileNav.removeAttribute('hidden');
        // double rAF : le navigateur peint l'état initial, puis joue la transition
        requestAnimationFrame(() => {
          requestAnimationFrame(() => mobileNav.classList.add('is-open'));
        });
        document.body.style.overflow = 'hidden';
      } else {
        mobileNav.inert = true;
        mobileNav.classList.remove('is-open');
        document.body.style.overflow = '';
        // laisse la transition de sortie se terminer
        window.setTimeout(() => {
          if (!mobileNav.classList.contains('is-open')) {
            mobileNav.setAttribute('hidden', '');
          }
        }, 550);
      }
    };

    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      setOpen(open);
    });

    mobileNav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      if (event.key === 'Escape' && open) {
        setOpen(false);
        toggle.focus();
        return;
      }
      if (event.key !== 'Tab' || !open) return;
      const focusable = [toggle, ...mobileNav.querySelectorAll('a[href]')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !focusable.includes(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !focusable.includes(active))) {
        event.preventDefault();
        first.focus();
      }
    });

    const wideViewport = window.matchMedia('(min-width: 60rem)');
    const closeOnWide = (event) => {
      if (event.matches) setOpen(false);
    };
    if (wideViewport.addEventListener) wideViewport.addEventListener('change', closeOnWide);
    else wideViewport.addListener?.(closeOnWide);
  }

  /* — Lien actif selon la section visible — */
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            const active =
              link.getAttribute('href') === `#${entry.target.id}`;
            link.classList.toggle('is-active', active);
            if (active) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((section) => io.observe(section));
  }
}
