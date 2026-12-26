// Bee Clean — navigation corporate : menu mobile, état actif, contraste sticky

export function init() {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('[data-nav-toggle]');
  const mobileNav = document.querySelector('[data-mobile-nav]');
  const navLinks = [...document.querySelectorAll('[data-nav-link]')];

  /* — Ombre discrète après le premier défilement — */
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-solid', window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* — État actif des liens — */
  const linkedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      return id ? [link, document.getElementById(id)] : null;
    })
   .filter((pair) => pair && pair[1]);

  const updateActive = () => {
    if (!linkedSections.length) return;
    const probe = window.scrollY + (header?.offsetHeight || 0) + 96;
    let activeId = linkedSections[0][1].id;
    linkedSections.forEach(([, section]) => {
      if (section.offsetTop <= probe) activeId = section.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${activeId}`);
    });
  };
  updateActive();
  window.addEventListener('scroll', updateActive, { passive: true });
  window.addEventListener('resize', updateActive);

  /* — Menu mobile accessible — */
  if (toggle && mobileNav) {
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      if (open) {
        mobileNav.inert = false;
        mobileNav.removeAttribute('hidden');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => mobileNav.classList.add('is-open'));
        });
        document.body.style.overflow = 'hidden';
      } else {
        mobileNav.inert = true;
        mobileNav.classList.remove('is-open');
        document.body.style.overflow = '';
        window.setTimeout(() => {
          if (!mobileNav.classList.contains('is-open')) {
            mobileNav.setAttribute('hidden', '');
          }
        }, 520);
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

    const wideViewport = window.matchMedia('(min-width: 64rem)');
    const closeOnWide = (event) => {
      if (event.matches) setOpen(false);
    };
    if (wideViewport.addEventListener) wideViewport.addEventListener('change', closeOnWide);
    else wideViewport.addListener?.(closeOnWide);
  }
}
