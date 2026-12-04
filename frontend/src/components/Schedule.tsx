import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import PixelIcon from './PixelIcon';

const DAYS = [
  {
    key: 'day1',
    label: 'Day 1',
    date: 'Mon · 04 Aug',
    title: 'Arrival & Orientation',
    items: [
      { time: '09:00', title: 'Registration & Welcome Kit', place: 'Main Gate → Block A', tag: 'Check-in' },
      { time: '11:00', title: 'Campus Tour: The First Quest', place: 'Quad → Library → Labs', tag: 'Tour' },
      { time: '13:00', title: 'Lunch with Your Seniors', place: 'Central Canteen', tag: 'Social' },
      { time: '15:30', title: 'Opening Ceremony & Address', place: 'Main Auditorium', tag: 'Main' },
    ],
  },
  {
    key: 'day2',
    label: 'Day 2',
    date: 'Tue · 05 Aug',
    title: 'Clubs & Communities',
    items: [
      { time: '09:30', title: 'Department Introductions', place: 'Respective Blocks', tag: 'Academic' },
      { time: '11:30', title: 'Club Fair: Pick Your Party', place: 'Open Grounds', tag: 'Clubs' },
      { time: '14:00', title: 'Workshop: Study Smarter, Not Harder', place: 'Seminar Hall 2', tag: 'Workshop' },
      { time: '17:00', title: 'Acoustic Evening & Open Mic', place: 'Amphitheatre', tag: 'Fun' },
    ],
  },
  {
    key: 'day3',
    label: 'Day 3',
    date: 'Wed · 06 Aug',
    title: 'Level Up & Launch',
    items: [
      { time: '10:00', title: 'Survival Guide: Hostel & Campus Life', place: 'Block C · Hall 1', tag: 'Guide' },
      { time: '12:30', title: 'Team Quest: Pixel Rally', place: 'Starts at Quad', tag: 'Game' },
      { time: '15:00', title: 'Freshers’ Photo & Farewell', place: 'Main Steps', tag: 'Photo' },
      { time: '16:30', title: 'Closing Note & Certificates', place: 'Main Auditorium', tag: 'Main' },
    ],
  },
];

export default function Schedule() {
  const [active, setActive] = useState(DAYS[0].key);
  const day = DAYS.find((d) => d.key === active) ?? DAYS[0];

  return (
    <section id="schedule" className="border-b-2 border-line-soft">
      <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 border-2 border-line bg-surface px-3 py-2 font-pixel text-[8px] uppercase tracking-wider shadow-pixel-sm">
            <PixelIcon name="calendar" size={10} className="text-accent-2" />
            Agenda
          </span>
          <h2 className="mt-6 font-pixel text-[17px] leading-[1.6] sm:text-[20px]">
            Three Days. One Quest.
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted">
            Switch between days to see exactly where you need to be.
          </p>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Event days"
          className="mt-10 flex flex-wrap justify-center gap-3"
        >
          {DAYS.map((d) => {
            const isActive = d.key === active;
            return (
              <button
                key={d.key}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActive(d.key)}
                className={`border-2 border-line px-4 py-3 font-pixel text-[9px] uppercase tracking-wider transition-all duration-150 ${
                  isActive
                    ? 'bg-ink text-bg shadow-pixel-sm -translate-y-0.5'
                    : 'bg-surface text-muted hover:text-ink hover:border-accent-2'
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        {/* Panel */}
        <div className="mt-8 border-2 border-line bg-surface shadow-pixel">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-line bg-surface-2 px-5 py-3.5">
            <span className="font-pixel text-[9px] tracking-wider">{day.title}</span>
            <span className="font-pixel text-[8px] uppercase tracking-wider text-muted">
              {day.date}
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={day.key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="divide-y-2 divide-line-soft"
            >
              {day.items.map((item) => (
                <li
                  key={`${day.key}-${item.time}`}
                  className="flex flex-col gap-3 p-5 transition-colors hover:bg-surface-2 sm:flex-row sm:items-center sm:gap-6"
                >
                  <div className="flex w-24 shrink-0 items-center gap-2.5 font-pixel text-[9px] text-accent-2">
                    <span className="h-2 w-2 shrink-0 bg-accent-2" aria-hidden="true" />
                    {item.time}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-pixel text-[10px] leading-relaxed">{item.title}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                      <PixelIcon name="pin" size={10} />
                      {item.place}
                    </p>
                  </div>
                  <span className="w-fit border-2 border-line-soft px-2.5 py-1.5 font-pixel text-[7px] uppercase tracking-wider text-muted">
                    {item.tag}
                  </span>
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}