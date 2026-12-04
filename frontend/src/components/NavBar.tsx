import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import PixelIcon from './PixelIcon';
import { useTheme } from '../theme';

const LINKS = [
  { label: 'Schedule', href: '#schedule' },
  { label: 'Clubs', href: '#clubs' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Guide', href: '#guide' },
];

export default function Navbar() {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b-2 border-line bg-bg/90 backdrop-blur-sm ${
        scrolled ? 'shadow-[0_4px_0_0_var(--c-shadow)]' : ''
      }`}
    >
      <nav className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        {/* Logo */}
        <a href="#top" className="group flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center border-2 border-line bg-accent text-on-accent shadow-pixel-sm">
            <PixelIcon name="star" size={16} />
          </span>
          <span className="leading-none">
            <span className="block font-pixel text-[10px] tracking-wide sm:text-[11px]">
              FRESHER QUEST
            </span>
            <span className="mt-1.5 block font-pixel text-[7px] text-muted">
              CLASS OF 2029
            </span>
          </span>
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-7 md:flex">
          {LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="font-pixel text-[9px] uppercase tracking-wider text-muted transition-colors hover:text-accent-2"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right cluster */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggle}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            className="pixel-btn px-3! py-2.5!"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ opacity: 0, rotate: -25, scale: 0.85 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 25, scale: 0.85 }}
                transition={{ duration: 0.18 }}
                className="text-accent-3"
              >
                <PixelIcon name={theme === 'light' ? 'moon' : 'sun'} size={14} />
              </motion.span>
            </AnimatePresence>
            <span className="hidden font-pixel text-[8px] sm:inline">
              {theme === 'light' ? 'DARK' : 'LIGHT'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="pixel-btn px-3! py-2.5! md:hidden"
          >
            <PixelIcon name={open ? 'minus' : 'plus'} size={14} />
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
            className="overflow-hidden border-t-2 border-line-soft bg-surface md:hidden"
          >
            <ul className="flex flex-col divide-y-2 divide-line-soft px-5 py-2">
              {LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between py-4 font-pixel text-[9px] uppercase tracking-wider text-muted"
                  >
                    {link.label}
                    <PixelIcon name="chevron" size={12} />
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}