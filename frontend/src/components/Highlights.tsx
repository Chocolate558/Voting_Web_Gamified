import { motion } from 'framer-motion';
import PixelIcon from './PixelIcon';

const CARDS = [
  {
    icon: 'calendar',
    title: 'Orientation Schedule',
    desc: 'Every kickoff, briefing and campus tour in one tidy, day-by-day list.',
    href: '#schedule',
    accent: 'var(--c-accent)',
  },
  {
    icon: 'pin',
    title: 'Campus & Event Map',
    desc: 'Find blocks, food courts, help desks — and the Wi-Fi that actually works.',
    href: '#guide',
    accent: 'var(--c-accent-2)',
  },
  {
    icon: 'users',
    title: 'Clubs & Communities',
    desc: '18 societies are recruiting. Pick your party before week one ends.',
    href: '#clubs',
    accent: 'var(--c-accent-3)',
  },
  {
    icon: 'bulb',
    title: 'Survival Tips',
    desc: "Seniors' cheat codes for registration, hostels, and cheap eats nearby.",
    href: '#faq',
    accent: 'var(--c-accent)',
  },
] as const;

export default function Highlights() {
  return (
    <section id="clubs" className="border-b-2 border-line-soft bg-bg-alt">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 border-2 border-line bg-surface px-3 py-2 font-pixel text-[8px] uppercase tracking-wider shadow-pixel-sm">
            <PixelIcon name="star" size={10} className="text-accent" />
            Quick Info
          </span>
          <h2 className="mt-6 font-pixel text-[17px] leading-[1.6] sm:text-[20px]">
            Everything You Need
            <br className="hidden sm:block" /> For Week One
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            Four essentials, zero guesswork. Tap a card to jump straight to the details.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map((card, i) => (
            <motion.a
              key={card.title}
              href={card.href}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.4, ease: 'easeOut', delay: i * 0.07 }}
              className="pixel-card pixel-card-hover group flex flex-col p-5"
            >
              <span
                className="grid h-11 w-11 place-items-center border-2 border-line"
                style={{ color: card.accent, background: 'var(--c-surface-2)' }}
              >
                <PixelIcon name={card.icon} size={18} />
              </span>

              <h3 className="mt-5 font-pixel text-[10px] leading-relaxed">{card.title}</h3>
              <p className="mt-3 flex-1 text-xs leading-6 text-muted">{card.desc}</p>

              <span className="mt-5 inline-flex items-center gap-1.5 font-pixel text-[8px] uppercase tracking-wider text-muted transition-colors group-hover:text-accent-2">
                Explore
                <PixelIcon name="chevron" size={10} />
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}