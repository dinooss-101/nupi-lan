import type { TrackedSectionId } from '../../lib/navigation/useActiveSection';
import { CalendarSquareIcon, LocationMarkerAngularIcon } from '../ui/icons';

export function MobileActionBar({
  activeSection,
}: {
  activeSection: TrackedSectionId | null;
}) {
  const hiddenInTargetSection =
    activeSection === 'participate' || activeSection === 'visit';

  return (
    <nav
      aria-label="Quick actions"
      aria-hidden={hiddenInTargetSection}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-[var(--control-border)] bg-[var(--paper)] pb-[env(safe-area-inset-bottom)] transition-transform duration-200 md:hidden ${
        hiddenInTargetSection
          ? 'translate-y-full pointer-events-none'
          : 'translate-y-0'
      }`}
    >
      <div className="grid grid-cols-2">
        <a
          href="#participate"
          tabIndex={hiddenInTargetSection ? -1 : undefined}
          className="flex min-h-[52px] items-center justify-center gap-1.5 min-[360px]:gap-2 bg-[var(--wine)] px-2.5 min-[360px]:px-4 py-3 text-xs min-[360px]:text-sm font-semibold text-[var(--white)] whitespace-nowrap hover:bg-[var(--wine-hover)] transition-colors duration-150"
        >
          <CalendarSquareIcon size={15} className="shrink-0" />
          <span>Register</span>
        </a>
        <a
          href="#visit"
          tabIndex={hiddenInTargetSection ? -1 : undefined}
          className="flex min-h-[52px] items-center justify-center gap-1.5 min-[360px]:gap-2 border-l border-[var(--control-border)] bg-[var(--paper)] px-2.5 min-[360px]:px-4 py-3 text-xs min-[360px]:text-sm font-semibold text-[var(--ink)] whitespace-nowrap hover:bg-[var(--paper-subtle)] transition-colors duration-150"
        >
          <LocationMarkerAngularIcon size={15} className="shrink-0" />
          <span>Venue &amp; directions</span>
        </a>
      </div>
    </nav>
  );
}
