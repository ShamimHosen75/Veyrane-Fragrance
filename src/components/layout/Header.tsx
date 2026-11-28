import { Menu, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Logo } from '@/components/ui/Logo';
import { NAV_LINKS } from '@/config/navigation';
import { track } from '@/lib/analytics';
import { useBag } from '@/stores/bagStore';
import { useUi } from '@/stores/uiStore';
import { bagItemCount } from '@/utils/pricing';

export const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const count = useBag((s) => bagItemCount(s.lines));
  const openBag = useUi((s) => s.openBag);
  const setMobileNavOpen = useUi((s) => s.setMobileNavOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ease-luxe ${
        scrolled
          ? 'border-b border-bronze-border/50 bg-obsidian/75 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-champagne focus:px-4 focus:py-2 focus:text-obsidian"
      >
        Skip to content
      </a>
      <div className="container-luxe flex h-[var(--nav-h)] items-center justify-between gap-6">
        <a href="#top" className="shrink-0" aria-label="Veyrane Fragrance — back to top">
          <Logo eager className="h-9 w-auto md:h-11" />
        </a>
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-8 xl:gap-10">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="group relative py-2 text-[0.68rem] font-medium uppercase tracking-wide2 text-ivory/75 transition-colors duration-300 hover:text-gold"
                >
                  {l.label}
                  <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-champagne transition-transform duration-500 ease-luxe group-hover:origin-left group-hover:scale-x-100" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <a href="#product" className="btn-gold hidden min-h-[42px] px-5 md:inline-flex">
            Order Now
          </a>
          <button
            type="button"
            className="icon-btn relative"
            onClick={() => {
              openBag();
              track('open_bag', { items: count });
            }}
            aria-label={`Open shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`}
            data-testid="bag-button"
          >
            <ShoppingBag size={18} aria-hidden />
            <span
              className={`tabular absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-champagne px-1 text-[0.65rem] font-bold text-obsidian transition-transform duration-300 ${count ? 'scale-100' : 'scale-0'}`}
              data-testid="bag-count"
              aria-hidden
            >
              {count}
            </span>
          </button>
          <button
            type="button"
            className="icon-btn lg:hidden"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open menu"
            aria-haspopup="dialog"
          >
            <Menu size={18} aria-hidden />
          </button>
        </div>
      </div>
    </header>
  );
};
