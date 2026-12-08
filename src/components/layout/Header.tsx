import { useEffect, useRef, useState } from 'react';
import { m } from 'motion/react';
import type { TrackedSectionId } from '../../lib/navigation/useActiveSection';
import { Button } from '../ui/button';
import { CloseIcon, MenuIcon } from '../ui/icons';
import { ScrollProgress } from '../ui/scroll-progress';

const NAV_LINKS: readonly { id: TrackedSectionId; href: string; label: string }[] = [
  { id: 'history', href: '#history', label: 'History' },
  { id: 'imas', href: '#imas', label: 'The Imas' },
  { id: 'programme', href: '#programme', label: 'Programme' },
  { id: 'participate', href: '#participate', label: 'Participate' },
  { id: 'visit', href: '#visit', label: 'Visit' },
];

export function Header({
  activeSection,
}: {
  activeSection: TrackedSectionId | null;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const handleResize = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    };
    desktopQuery.addEventListener('change', handleResize);
    return () => desktopQuery.removeEventListener('change', handleResize);
  }, []);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-[var(--wine)] focus:px-5 focus:py-3 focus:text-sm focus:font-medium focus:text-[var(--white)]"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b-2 border-foreground/15 bg-background">
        <div className="editorial-container flex h-[60px] items-center justify-between gap-6 lg:h-[72px]">
          <div className="flex items-center gap-4 shrink-0">
            <a
              href="#top"
              className="inline-flex min-h-[44px] items-center font-serif text-xl font-bold tracking-[0.06em] text-[var(--wine)] whitespace-nowrap shrink-0 lg:text-2xl"
            >
              NUPI LAN
            </a>
            <span
              aria-hidden="true"
              className="hidden xl:inline-block h-4 w-px bg-[var(--stone)]"
            />
            <span className="hidden xl:inline-block text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--muted-foreground)] tabular-nums whitespace-nowrap">
              12 Dec 2026 · Delhi
            </span>
          </div>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={`editorial-link py-2 text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-[var(--wine)] font-semibold'
                      : 'text-[var(--ink)] hover:text-[var(--wine)]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <Button asChild size="compact" className="hidden lg:inline-flex">
              <a href="#participate">Register</a>
            </Button>

            <button
              ref={toggleBtnRef}
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--control-border)] bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--paper-subtle)] lg:hidden cursor-pointer"
            >
              {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>

        <ScrollProgress />

        {menuOpen && (
          <m.nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0.75, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="border-t border-[var(--control-border)] bg-[var(--paper)] lg:hidden"
          >
            <div className="editorial-container py-4">
              <ul className="divide-y divide-[var(--stone)]">
                {NAV_LINKS.map((link) => {
                  const isActive = activeSection === link.id;
                  return (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        onClick={closeMenu}
                        aria-current={isActive ? 'location' : undefined}
                        className={`flex min-h-[48px] items-center justify-between py-3 text-base font-medium hover:text-[var(--wine)] ${
                          isActive ? 'text-[var(--wine)] font-semibold' : 'text-[var(--ink)]'
                        }`}
                      >
                        <span>{link.label}</span>
                        {isActive && (
                          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--wine)]">
                            Current
                          </span>
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4 pt-4 border-t border-[var(--stone)]">
                <Button asChild className="w-full">
                  <a href="#participate" onClick={closeMenu}>
                    Register
                  </a>
                </Button>
              </div>
            </div>
          </m.nav>
        )}
      </header>
    </>
  );
}
