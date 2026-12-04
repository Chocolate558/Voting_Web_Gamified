import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import PixelIcon from './PixelIcon';

const FAQS = [
  {
    q: 'What should I bring on Day 1?',
    a: 'Your admission letter, a government ID, two passport photos and a notebook. A refillable bottle helps too — the campus is bigger than it looks on the map.',
  },
  {
    q: 'Is the Fresher Welcome mandatory?',
    a: 'Yes. Attendance is recorded for all three days and your orientation certificate depends on it. If you have a genuine conflict, email the student office before 01 Aug.',
  },
  {
    q: 'How do I register for clubs?',
    a: 'Visit the Club Fair on Day 2 between 11:30 and 14:00. Each society has its own desk — scan the pixel code at the desk to fill the sign-up form.',
  },
  {
    q: 'Is there parking or shuttle service?',
    a: 'Shuttles run every 20 minutes from the city rail station between 08:00 and 18:00. Two-wheeler parking is available behind Block D with a valid ID.',
  },
  {
    q: 'Who do I contact in an emergency?',
    a: 'The student help desk is at the Main Gate lobby and is open 08:00–20:00. For anything urgent after hours, call the campus security line listed in the footer.',
  },
];

export default function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="bg-bg-alt border-b-2 border-line-soft">
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 border-2 border-line bg-surface px-3 py-2 font-pixel text-[8px] uppercase tracking-wider shadow-pixel-sm">
            <PixelIcon name="bulb" size={10} className="text-accent-3" />
            FAQ
          </span>
          <h2 className="mt-6 font-pixel text-[17px] leading-[1.6] sm:text-[20px]">
            Questions, Answered
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            Still stuck? Write to us at hello@fresherquest.edu
          </p>
        </div>

        <div className="mt-10 space-y-4">
          {FAQS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className="border-2 border-line bg-surface shadow-pixel">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="font-pixel text-[10px] leading-relaxed">{item.q}</span>
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center border-2 border-line transition-colors ${
                      isOpen ? 'bg-accent text-on-accent' : 'bg-surface-2 text-ink'
                    }`}
                  >
                    <PixelIcon name={isOpen ? 'minus' : 'plus'} size={12} />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <p className="border-t-2 border-line-soft px-5 py-4 text-sm leading-7 text-muted">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}