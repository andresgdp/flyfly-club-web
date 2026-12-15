// Site-wide motion: scroll-triggered entrances, eased in-page navigation.
// Page-to-page transitions are CSS cross-document view transitions (global.css).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { SplitText } from 'gsap/SplitText';
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, SplitText);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const still = new URLSearchParams(location.search).has('still');

/* ---------- in-page anchors: glide instead of jump ---------- */
const offsetFor = (el: Element) => {
  const sm = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const header = document.querySelector<HTMLElement>('.site-header');
  return Math.max(sm, header ? header.offsetHeight - 2 : 0);
};
const glideTo = (target: HTMLElement, hash: string) => {
  const y = target.getBoundingClientRect().top + scrollY - offsetFor(target);
  const dist = Math.abs(y - scrollY);
  const done = () => {
    if (location.hash !== hash) history.pushState(null, '', hash);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };
  if (reduce) { scrollTo(0, y); done(); return; }
  gsap.to(window, {
    scrollTo: { y, autoKill: true },
    duration: gsap.utils.clamp(0.7, 1.6, 0.5 + dist / 4000),
    ease: 'power3.inOut',
    onComplete: done,
  });
};
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as Element).closest?.('a[href*="#"]') as HTMLAnchorElement | null;
  if (!a || a.target === '_blank') return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
  const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
  if (!target) return;
  e.preventDefault();
  glideTo(target, url.hash);
});

// Arriving from another page with a #section (e.g. /menu → /#destinos): land at the top, then glide down.
if (location.hash && !reduce && !still && document.referrer.startsWith(location.origin)) {
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) {
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    const hash = location.hash;
    addEventListener('load', () => setTimeout(() => glideTo(target, hash), 350), { once: true });
  }
}

/* ---------- entrances on scroll ---------- */
if (!reduce && !still) {
  // Headings rise line by line out of a mask.
  document.querySelectorAll<HTMLElement>('main section:not(.hero) h2, main .intro h1, [data-reveal-title]').forEach((h) => {
    document.fonts.ready.then(() => {
      const split = SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'rv-line' });
      gsap.from(split.lines, {
        yPercent: 105, duration: 1.15, ease: 'expo.out', stagger: 0.09,
        scrollTrigger: { trigger: h, start: 'top 88%', once: true },
        onComplete: () => split.revert(),
      });
    });
  });

  // Content blocks fade up in small staggered groups.
  const blocks = [
    '.sim .lead', '.sim .lab', '.sim .steps > li', '.sim .photos figure',
    '.dest .head p', '.dest .picker', '.dest .stage',
    '.plans .head p', '.plans .bill > li', '.plans .first',
    '.gastro .side > *', '.gastro .seat',
    '.lounge .lead', '.lounge .cowork', '.lounge .compare',
    '.events .lead', '.events .kinds > li', '.events .actions', '.events .rating',
    '.locate .addr', '.locate .ctas', '.locate .hours', '.locate .tel', '.locate .viewport',
    '.site-footer .claim', '.site-footer .cta', '.site-footer .cols > *',
    '[data-reveal]',
  ].join(',');
  const els = gsap.utils.toArray<HTMLElement>(blocks);
  gsap.set(els, { opacity: 0, y: 44 });
  ScrollTrigger.batch(els, {
    start: 'top 90%', once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.08, clearProps: 'opacity,transform' }),
  });

  // Large photographs open like a shutter.
  gsap.utils.toArray<HTMLElement>('.gastro .bar, .events .photo, [data-reveal-img]').forEach((fig) => {
    gsap.fromTo(fig, { clipPath: 'inset(14% 8% 14% 8% round 28px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.4, ease: 'expo.out',
      scrollTrigger: { trigger: fig, start: 'top 85%', once: true },
      clearProps: 'clipPath',
    });
  });
  // ScrollTrigger refreshes itself on 'load' (autoRefreshEvents); a second manual refresh only doubled the reflow.
}
