/* Progressive enhancement: native page scrolling drives the product presentation. */
(() => {
  const home = document.getElementById('home');
  const scene = document.querySelector('.product-scroll-scene');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!home || !scene) return;
  const targets = [...document.querySelectorAll('.research-background .split-layout > div, .stats-layout > div, .section-heading, .landing-tile, .process-list > div, .landing-cta .landing-container')];
  let observer;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        // Keep observing so every pass through the page can replay the reveal.
        entry.target.classList.toggle('is-visible', entry.isIntersecting);
      });
    }, { threshold: 0.12 });
    targets.forEach((el, i) => {
      el.classList.add('scroll-reveal');
      el.style.setProperty('--reveal-delay', `${(i % 3) * 75}ms`);
      observer.observe(el);
    });
  }
  let scheduled = false;
  function render() {
    scheduled = false;
    if (home.hidden || motion.matches) return;
    const rect = scene.getBoundingClientRect();
    const distance = Math.max(1, scene.offsetHeight - window.innerHeight + 60);
    const progress = Math.min(1, Math.max(0, (60 - rect.top) / distance));
    scene.style.setProperty('--story-progress', progress.toFixed(4));
  }
  function schedule() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(render); }
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('hashchange', schedule);
  motion.addEventListener('change', () => {
    if (motion.matches) scene.style.setProperty('--story-progress', '0');
    else schedule();
  });
  render();
})();
