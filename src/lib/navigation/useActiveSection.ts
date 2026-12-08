import { useEffect, useState } from 'react';

export const TRACKED_SECTION_IDS = [
  'history',
  'imas',
  'programme',
  'participate',
  'visit',
] as const;

export type TrackedSectionId = (typeof TRACKED_SECTION_IDS)[number];

export function useActiveSection(): TrackedSectionId | null {
  const [activeId, setActiveId] = useState<TrackedSectionId | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const elements = TRACKED_SECTION_IDS.map((id) =>
      document.getElementById(id),
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const visibleRatios = new Map<TrackedSectionId, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as TrackedSectionId;
          if (entry.isIntersecting) {
            visibleRatios.set(id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(id);
          }
        }

        if (visibleRatios.size === 0) {
          if (window.scrollY < 240) {
            setActiveId(null);
          }
          return;
        }

        let bestId: TrackedSectionId | null = null;
        let bestRatio = -1;
        for (const [id, ratio] of visibleRatios.entries()) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestId) {
          setActiveId(bestId);
        }
      },
      {
        rootMargin: '-20% 0px -45% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return activeId;
}
