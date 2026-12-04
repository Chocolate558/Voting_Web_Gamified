import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import PixelIcon, { PixelSprite } from './PixelIcon';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: 'easeOut', delay: i * 0.08 },
  }),
};

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden border-b-2 border-line-soft">
      <div className="pointer-events-none absolute inset-0 pixel-grid opacity-60" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
        {/* ---------- Copy ---------- */}
        <div>
          <motion.span
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0}
            className="inline-flex items-center gap-2 border-2 border-line bg-surface px-3 py-2 font-pixel text-[8px] uppercase tracking-wider shadow-pixel-sm"
          >
            <PixelIcon name="star" size={10} className="text-accent" />
            Welcome, Class of 2029
          </motion.span>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={1}
            className="mt-7 font-pixel text-[22px] leading-[1.55] sm:text-[28px] lg:text-[34px]"
          >
            Level Up:
            <br />
            <span className="text-accent">Welcome</span>{' '}
            <span className="text-accent-2">Freshers!</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={2}
            className="mt-6 max-w-xl text-sm leading-7 text-muted sm:text-[15px]"
          >
            Northfield Institute of Technology invites you to three days of orientation,
            club recruitments and campus quests. Grab your welcome kit, meet your seniors,
            and start your first semester one level ahead.
          </motion.p>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={3}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a href="#schedule" className="pixel-btn pixel-btn-primary">
              Start Quest
              <PixelIcon name="chevron" size={12} />
            </a>
            <a href="#guide" className="pixel-btn pixel-btn-ghost">
              RSVP Now
            </a>
          </motion.div>

          {/* Micro stats */}
          <motion.dl
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={4}
            className="mt-11 grid max-w-md grid-cols-3 gap-3"
          >
            {[
              { k: 'Freshers', v: '1.2K+' },
              { k: 'Clubs', v: '18' },
              { k: 'Days', v: '03' },
            ].map((s) => (
              <div key={s.k} className="border-2 border-line bg-surface px-3 py-3 shadow-pixel-sm">
                <dt className="font-pixel text-[7px] uppercase tracking-wider text-muted">
                  {s.k}
                </dt>
                <dd className="mt-2 font-pixel text-[12px] text-accent-2">{s.v}</dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* ---------- Pixel player card ---------- */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut', delay: 0.2 }}
          className="relative mx-auto w-full max-w-sm"
        >
          <div className="pixel-card relative z-10 overflow-hidden">
            {/* card header */}
            <div className="flex items-center justify-between border-b-2 border-line bg-surface-2 px-4 py-2.5">
              <span className="font-pixel text-[8px] tracking-wider text-muted">
                PLAYER CARD
              </span>
              <span className="flex gap-1.5">
                <span className="h-2 w-2 bg-accent" />
                <span className="h-2 w-2 bg-accent-2" />
                <span className="h-2 w-2 bg-accent-3" />
              </span>
            </div>

            {/* card body */}
            <div className="p-5">
              <div className="flex items-center gap-4">
                <div className="grid h-20 w-20 shrink-0 place-items-center border-2 border-line bg-surface-2">
                  <PixelSprite name="trophy" size={56} />
                </div>
                <div className="min-w-0">
                  <p className="font-pixel text-[10px] leading-relaxed">NEW FRESHER</p>
                  <p className="mt-2.5 text-xs leading-6 text-muted">
                    Class of 2029
                    <br />
                    Undeclared · Block A
                  </p>
                </div>
              </div>

              {/* XP bar */}
              <div className="mt-6">
                <div className="flex items-center justify-between font-pixel text-[7px] uppercase tracking-wider text-muted">
                  <span>XP</span>
                  <span>680 / 1000</span>
                </div>
                <div className="mt-2.5 h-4 border-2 border-line bg-surface-2 p-0.5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '68%' }}
                    transition={{ duration: 0.9, ease: 'easeOut', delay: 0.6 }}
                    className="h-full bg-accent"
                  />
                </div>
              </div>

              {/* perks */}
              <ul className="mt-5 space-y-2.5 border-t-2 border-line-soft pt-5">
                {['Welcome Kit', 'Campus Map', 'Senior Buddy'].map((perk) => (
                  <li key={perk} className="flex items-center gap-2.5 text-xs text-muted">
                    <PixelIcon name="check" size={11} className="text-accent" />
                    {perk}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Floating pixel confetti (very subtle) */}
          <motion.span
            aria-hidden="true"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -left-5 -top-5 h-3 w-3 border-2 border-line bg-accent-3"
          />
          <motion.span
            aria-hidden="true"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -right-4 top-16 h-2.5 w-2.5 border-2 border-line bg-accent-2"
          />
          <motion.span
            aria-hidden="true"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-4 left-10 h-3 w-3 border-2 border-line bg-accent"
          />
        </motion.div>
      </div>
    </section>
  );
}