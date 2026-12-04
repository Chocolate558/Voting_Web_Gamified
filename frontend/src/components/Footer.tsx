import { motion } from 'framer-motion';
import PixelIcon from './PixelIcon';

const COLUMNS = [
  {
    title: 'Event',
    links: ['Schedule', 'Clubs & Societies', 'Campus Map', 'Survival Guide'],
  },
  {
    title: 'Support',
    links: ['Help Desk', 'Accessibility', 'Anti-Ragging Cell', 'Lost & Found'],
  },
  {
    title: 'Contact',
    links: ['hello@fresherquest.edu', '+91 98765 43210', 'Main Gate Lobby, Block A'],
  },
];

export default function Footer() {
  return (
    <footer id="guide" className="bg-bg">
      {/* CTA band */}
      <div className="mx-auto max-w-6xl px-5 pt-16 sm:px-8 sm:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="pixel-card flex flex-col items-center gap-6 px-6 py-10 text-center sm:px-10"
        >
          <span className="grid h-12 w-12 place-items-center border-2 border-line bg-accent-3 text-(--c-on-accent)">
            <PixelIcon name="star" size={20} />
          </span>
          <h2 className="font-pixel text-[15px] leading-[1.6] sm:text-[18px]">
            Ready to Start Your Quest?
          </h2>
          <p className="max-w-lg text-sm leading-7 text-muted">
            Reserve your welcome kit before 01 Aug. It takes thirty seconds and saves you a
            queue on Day 1.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="#top" className="pixel-btn pixel-btn-primary">
              RSVP Now
              <PixelIcon name="chevron" size={12} />
            </a>
            <a href="#schedule" className="pixel-btn pixel-btn-ghost">
              View Schedule
            </a>
          </div>
        </motion.div>
      </div>

      {/* Links */}
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 border-t-2 border-line-soft pt-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center border-2 border-line bg-accent text-on-accent shadow-pixel-sm">
                <PixelIcon name="star" size={16} />
              </span>
              <span className="font-pixel text-[10px] tracking-wide">FRESHER QUEST</span>
            </div>
            <p className="mt-5 max-w-xs text-xs leading-6 text-muted">
              The official welcome programme of Northfield Institute of Technology.
              Three days of orientation, clubs and campus quests for the Class of 2029.
            </p>
            <div className="mt-5 flex gap-2.5">
              {(['star', 'users', 'pin'] as const).map((icon) => (
                <a
                  key={icon}
                  href="#top"
                  aria-label={icon}
                  className="grid h-9 w-9 place-items-center border-2 border-line bg-surface text-muted transition-colors hover:border-accent hover:text-accent"
                >
                  <PixelIcon name={icon} size={13} />
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="font-pixel text-[8px] uppercase tracking-wider text-muted">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#top"
                      className="text-xs leading-6 text-ink/80 transition-colors hover:text-accent-2"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t-2 border-line-soft pt-6 sm:flex-row">
          <p className="font-pixel text-[7px] uppercase tracking-wider text-muted">
            © 2025 Northfield Institute of Technology
          </p>
          <p className="font-pixel text-[7px] uppercase tracking-wider text-muted">
            Built with pixels &amp; patience
          </p>
        </div>
      </div>
    </footer>
  );
}