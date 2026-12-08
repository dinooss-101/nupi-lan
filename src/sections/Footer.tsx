import { EVENT_CONFIG } from '../config/event';
import { APPROVED_EDITORIAL_COPY, BRAND_ASSETS } from '../content/approved';
import { BlurFade } from '../components/ui/blur-fade';
import { Separator } from '../components/ui/separator';
import { TextAnimate } from '../components/ui/text-animate';

const FOOTER_LINKS = [
  { href: '#top', label: 'Top' },
  { href: '#history', label: 'History' },
  { href: '#imas', label: 'The Imas' },
  { href: '#programme', label: 'Programme' },
  { href: '#participate', label: 'Participate' },
  { href: '#visit', label: 'Visit' },
] as const;

export function Footer() {
  const { logos } = BRAND_ASSETS;
  const poweredByItems = [
    { ...EVENT_CONFIG.poweredBy[0], logo: logos.dmcc },
    { ...EVENT_CONFIG.poweredBy[1], logo: logos.msad },
    { ...EVENT_CONFIG.poweredBy[2], logo: logos.meiteiHeritage },
  ] as const;

  return (
    <footer
      id="credits"
      className="on-dark bg-[var(--ink)] text-[var(--white)] pt-14 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:pt-16 md:pb-14"
    >
      <BlurFade className="editorial-container" offset={6} duration={0.3}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--white)]/75">
              {EVENT_CONFIG.title}
            </p>
            <TextAnimate
              as="p"
              className="font-serif text-3xl sm:text-4xl font-semibold text-[var(--white)]"
            >
              {APPROVED_EDITORIAL_COPY.closingMessage}
            </TextAnimate>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="editorial-link inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--white)]/85 hover:text-[var(--white)]"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Official Organisation, Partners & Refreshments Sponsor Credits */}
        <div className="my-10 border-y border-[var(--white)]/20 py-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4 flex flex-col gap-4">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--white)]/75">
                Organised by
              </p>
              <div className="flex items-center gap-4">
                <div className="shrink-0 border border-[var(--white)]/25 bg-[var(--white)] p-1.5">
                  <img
                    src={`${logos.nupi.src}?v=2`}
                    alt={logos.nupi.alt}
                    width={logos.nupi.width}
                    height={logos.nupi.height}
                    loading="eager"
                    decoding="async"
                    className="block size-14 object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-sans text-base font-semibold text-[var(--white)]">
                    {EVENT_CONFIG.organiser.shortName}
                  </p>
                  <p className="text-sm leading-snug text-[var(--white)]/80">
                    {EVENT_CONFIG.organiser.fullName}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 flex flex-col gap-4 lg:border-l lg:border-[var(--white)]/20 lg:pl-8">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--white)]/75">
                Powered by
              </p>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {poweredByItems.map((partner) => (
                  <div key={partner.shortName} className="flex items-center gap-4">
                    <div className="shrink-0 border border-[var(--white)]/25 bg-[var(--white)] p-1.5">
                      <img
                        src={`${partner.logo.src}?v=2`}
                        alt={partner.logo.alt}
                        width={partner.logo.width}
                        height={partner.logo.height}
                        loading="eager"
                        decoding="async"
                        className="block size-14 object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-sans text-base font-semibold text-[var(--white)]">
                        {partner.shortName}
                      </p>
                      <p className="text-sm leading-snug text-[var(--white)]/80">
                        {partner.fullName}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {EVENT_CONFIG.refreshmentsAcknowledgment.approved ? (
            <div className="mt-8 border-t border-[var(--white)]/15 pt-8 flex flex-col gap-4">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[var(--white)]/75">
                Refreshments Sponsor
              </p>
              <div className="flex items-center gap-4">
                <div className="shrink-0 border border-[var(--white)]/25 bg-[var(--white)] p-1.5">
                  <img
                    src={`${logos.wari.src}?v=2`}
                    alt={logos.wari.alt}
                    width={logos.wari.width}
                    height={logos.wari.height}
                    loading="eager"
                    decoding="async"
                    className="block size-14 object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-sans text-base font-semibold text-[var(--white)]">
                    {EVENT_CONFIG.refreshmentsAcknowledgment.sponsorName}
                  </p>
                  <p className="text-sm leading-snug text-[var(--white)]/80">
                    {EVENT_CONFIG.refreshmentsAcknowledgment.text}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <Separator className="mb-6 bg-[var(--white)]/15" />

        <div className="flex flex-col gap-4 text-xs leading-relaxed text-[var(--white)]/80 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-1.5 max-w-[72ch]">
            <p>
              Archival photographs: E-Pao, Nupi Lan gallery (2016); captions as supplied, with committee-requested corrections. Hero artwork: Women of Resolve, Manipuri Harvest Mural (commemorative illustration).
            </p>
            <p>
              Privacy notice: No registration data, personal contact details, cookies, or third-party analytics trackers are collected or stored on this preview site.
            </p>
          </div>
          <p className="font-sans text-sm font-medium text-[var(--white)] shrink-0">
            {EVENT_CONFIG.designCredit}
          </p>
        </div>
      </BlurFade>
    </footer>
  );
}
