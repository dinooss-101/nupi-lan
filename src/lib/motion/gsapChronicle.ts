import { isReducedMotionPreferred } from './preferences';

export interface GsapChronicleController {
  refresh: () => void;
  cleanup: () => void;
}

const NOOP_CONTROLLER: GsapChronicleController = {
  refresh: () => {},
  cleanup: () => {},
};

export async function mountGsapChronicle(
  root: HTMLElement,
): Promise<GsapChronicleController> {
  if (isReducedMotionPreferred()) {
    return NOOP_CONTROLLER;
  }

  let cancelled = false;
  let activeContext: gsap.Context | null = null;
  let refreshFn = () => {};

  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ]);

  if (cancelled || isReducedMotionPreferred()) {
    return NOOP_CONTROLLER;
  }

  gsap.registerPlugin(ScrollTrigger);

  const boundElements = new WeakSet<Element>();

  const bindDynamicBatches = () => {
    const newBatchTargets = Array.from(
      root.querySelectorAll<HTMLElement>(
        '[data-motion-plate], [data-motion-portrait]',
      ),
    ).filter((el) => !boundElements.has(el));

    if (newBatchTargets.length === 0) return;

    newBatchTargets.forEach((el) => boundElements.add(el));

    ScrollTrigger.batch(newBatchTargets, {
      start: 'top 92%',
      once: true,
      onEnter: (elements) => {
        gsap.from(elements, {
          y: 14,
          duration: 0.5,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'transform',
        });
      },
    });
  };

  activeContext = gsap.context(() => {
    const progressBar = root.querySelector<HTMLElement>('[data-motion-progress]');
    if (progressBar) {
      gsap.fromTo(
        progressBar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.2,
          },
        },
      );
    }

    // Keep hero copy and mural at opacity: 1 from first paint so LCP never dips.
    const heroRule = root.querySelector<HTMLElement>('[data-motion-hero-rule]');
    if (heroRule) {
      gsap.from(heroRule, {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.65,
        ease: 'power2.out',
        clearProps: 'transform',
      });
    }

    root.querySelectorAll<HTMLElement>('[data-motion-rule]').forEach((rule) => {
      gsap.from(rule, {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.6,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: rule,
          start: 'top 90%',
          once: true,
        },
      });
    });

    const chronicleCards = root.querySelectorAll<HTMLElement>(
      '[data-motion-chronicle-card]',
    );
    if (chronicleCards.length > 0) {
      gsap.from(chronicleCards, {
        y: 18,
        duration: 0.6,
        stagger: 0.12,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: chronicleCards[0],
          start: 'top 86%',
          once: true,
        },
      });
    }

    bindDynamicBatches();

    ScrollTrigger.batch('[data-motion-phase]', {
      start: 'top 88%',
      once: true,
      onEnter: (elements) => {
        gsap.from(elements, {
          y: 16,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform',
        });
      },
    });

    root
      .querySelectorAll<HTMLElement>('[data-motion-reveal]')
      .forEach((el) => {
        gsap.from(el, {
          y: 12,
          duration: 0.5,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });
  }, root);

  refreshFn = () => {
    if (!activeContext) return;
    activeContext.add(() => {
      bindDynamicBatches();
    });
    ScrollTrigger.refresh();
  };

  return {
    refresh: () => refreshFn(),
    cleanup: () => {
      cancelled = true;
      activeContext?.revert();
      activeContext = null;
    },
  };
}
