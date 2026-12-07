import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from '../../components/UserComponents/NavBar';

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

interface Candidate {
  id: string;
  name: string;
  color: string;
  image: string;
  description: string;
  tags: string[];
}

const CANDIDATES: Candidate[] = [
  {
    id: 'c1',
    name: 'Aung Kaung Myat',
    color: '#BBACAF',
    image: 'https://picsum.photos/seed/vote-a1/900/1125',
    description:
      'Third-year Computer Engineering & Information Technology student. Led the YTU Robotics Club through two national competitions and rebuilt the club’s workshop booking system from scratch. Grew up in Mandalay and moved to Yangon in 2019 to study engineering.',
    tags: ['Robotics Club', 'GPA 3.87', 'Mandalay'],
  },
  {
    id: 'c2',
    name: 'Thiri Win Hlaing',
    color: '#977F6D',
    image: 'https://picsum.photos/seed/vote-b1/900/1125',
    description:
      'Civil engineering finalist and two-term class representative. Coordinated the 2024 flood-response volunteer team that reinforced embankments in Dagon Seikkan. Keeps a notebook of every complaint she has ever received — and a second one of the ones she has closed.',
    tags: ['600 volunteer hrs', 'GPA 3.92', 'Dagon'],
  },
  {
    id: 'c3',
    name: 'Zay Yar Min',
    color: '#C2491D',
    image: 'https://picsum.photos/seed/vote-c1/900/1125',
    description:
      'Electrical Power student, student-journal editor, and the person who actually reads the constitution. Ran the fastest-recorded minutes process in union history — 48 hours from meeting to published notes, every single time.',
    tags: ['Student journal', 'GPA 3.71', 'Bilingual'],
  },
  {
    id: 'c4',
    name: 'Nandar Htet',
    color: '#069494',
    image: 'https://picsum.photos/seed/vote-d1/900/1125',
    description:
      'IT finalist with a minor in accounting from an external programme. Audited three club budgets last year and found 18% of union spending going to unused subscriptions. Wants every student to see exactly where the money goes.',
    tags: ['3 audits', 'GPA 3.84', 'Public ledger'],
  },
  {
    id: 'c5',
    name: 'Kyaw Thiha',
    color: '#B91832',
    image: 'https://picsum.photos/seed/vote-e1/900/1125',
    description:
      'Mechanical engineering sophomore and captain of the university football team. Organised the first inter-department futsal league in four years — 14 teams, zero scheduling conflicts, and a trophy made out of a recycled bearing.',
    tags: ['Team captain', '14 teams', 'East courts'],
  },
];

/* card transforms per distance from the active slide */
const SCALES = [1, 0.76, 0.56];
const BLURS = [0, 3, 6];
const OPACITIES = [1, 0.72, 0.45];
const Z_INDEX = [30, 20, 10];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function CandidateCarousel() {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [stageW, setStageW] = useState(360);
  const [cardW, setCardW] = useState(220);
  const [isMobile, setIsMobile] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const total = CANDIDATES.length;
  const active = CANDIDATES[index];

  /* keep the card width responsive — everything else is derived from it */
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      const w = el.getBoundingClientRect().width;
      const mobile = window.innerWidth < 640;
      setStageW(w);
      setIsMobile(mobile);

      if (mobile) {
        // Keeps the center card prominent while leaving slim slivers of prev/next on the sides
        setCardW(Math.min(340, Math.max(220, w * 0.84)));
      } else {
        setCardW(Math.min(340, Math.max(180, w * 0.38)));
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const go = (d: number) => {
    setDir(d);
    setIndex((prev) => (prev + d + total) % total);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        setDir(-1);
        setIndex((prev) => (prev - 1 + total) % total);
      }
      if (e.key === 'ArrowRight') {
        setDir(1);
        setIndex((prev) => (prev + 1) % total);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [total]);

  /* shortest signed distance between a slide and the active one */
  const offsetOf = (i: number) => {
    let d = i - index;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return d;
  };

  const xFor = (abs: number) => {
    if (abs === 0) return 0;
    if (isMobile) {
      // Only a small fraction of prev/next card peeks past the left/right edges
      return abs === 1 ? stageW * 0.56 : stageW * 1.1;
    }
    return abs === 1 ? cardW * 0.72 : cardW * 1.32;
  };

  return (
    <section className="relative max-h-screen w-screen pb-10">
      <Navbar isLogin={false} />

      <main className="mx-auto w-full max-w-4xl px-4">
        {/* ---------------- Top: candidate name ---------------- */}
        <div className={`${isMobile ? "mt-3" : "-mt-3"} flex flex-col items-center text-center`}>
          <div className="flex min-h-18 w-full items-center justify-center sm:min-h-22">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: dir > 0 ? 16 : -16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: dir > 0 ? -16 : 16 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="flex flex-col items-center px-2"
              >
                <h2 className="text-xl font-bold uppercase leading-tight tracking-wide text-slate-800 sm:text-2xl md:text-[32px] dark:text-slate-200">
                  {active.name}
                </h2>
                <p className="mt-1 font-pixel text-[10px] uppercase tracking-widest text-blue-600 sm:text-[11px] dark:text-blue-400">
                  Roll Num {active.id}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* ---------------- Middle: carousel ---------------- */}
        <div ref={stageRef} className="relative">
          {/* clipping layer keeps the blurred cards from breaking the page */}
          <div className="relative overflow-hidden py-4">
            {/* invisible spacer defines the stage height */}
            <div
              aria-hidden
              className="invisible mx-auto"
              style={{ width: cardW, aspectRatio: '4 / 5' }}
            />

            {CANDIDATES.map((c, i) => {
              const offset = offsetOf(i);
              const abs = Math.min(Math.abs(offset), 2);
              const isActive = offset === 0;
              const targetOpacity = isMobile && abs > 1 ? 0 : OPACITIES[abs];

              return (
                <div
                  key={c.id}
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ zIndex: Z_INDEX[abs] }}
                >
                  <motion.div
                    animate={{
                      x: Math.sign(offset) * xFor(abs),
                      scale: SCALES[abs],
                      opacity: targetOpacity,
                      filter: `blur(${BLURS[abs]}px)`,
                    }}
                    transition={{ type: 'spring', stiffness: 240, damping: 28 }}
                    style={{ width: cardW }}
                    onClick={() => {
                      if (isActive) return;
                      setDir(Math.sign(offset));
                      setIndex(i);
                    }}
                    className={`relative shrink-0 will-change-transform ${
                      isActive ? '' : 'cursor-pointer'
                    }`}
                  >
                    {/* photo frame */}
                    <div className="rounded-2xl border-[3px] border-slate-900 bg-white p-1.5 shadow-[6px_6px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[6px_6px_0px_#020617]">
                      <div className="relative overflow-hidden rounded-xl border-2 border-slate-900 dark:border-slate-700">
                        <img
                          src={c.image}
                          alt={c.name}
                          draggable={false}
                          className="aspect-4/5 w-full select-none object-cover"
                        />

                        {/* pixel number tag */}
                        <span
                          className="absolute left-2 top-2 rounded-md border-2 border-slate-900 px-2 py-0.5 font-pixel text-[10px] tracking-wider text-slate-900"
                          style={{ backgroundColor: c.color }}
                        >
                          {String(i + 1).padStart(2, '0')}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>

          {/* left arrow */}
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous candidate"
            className="absolute left-0 top-1/2 z-40 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-xl border-[3px] border-slate-900 bg-white text-slate-900 shadow-[4px_4px_0px_#0f172a] transition-colors duration-150 hover:bg-blue-50 active:scale-95 sm:h-12 sm:w-12 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[4px_4px_0px_#020617] dark:hover:bg-slate-700"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M15 5L8 12L15 19"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="square"
              />
            </svg>
          </button>

          {/* right arrow */}
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next candidate"
            className="absolute right-0 top-1/2 z-40 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-xl border-[3px] border-slate-900 bg-white text-slate-900 shadow-[4px_4px_0px_#0f172a] transition-colors duration-150 hover:bg-blue-50 active:scale-95 sm:h-12 sm:w-12 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[4px_4px_0px_#020617] dark:hover:bg-slate-700"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 5L16 12L9 19"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="square"
              />
            </svg>
          </button>
        </div>

        {/* ---------------- dots ---------------- */}
        <div className="mt-1 flex items-center justify-center gap-2">
          {CANDIDATES.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                if (i === index) return;
                setDir(i > index ? 1 : -1);
                setIndex(i);
              }}
              aria-label={`Go to ${c.name}`}
              className={`h-3 w-3 rounded-sm border-2 border-slate-900 transition-transform duration-150 dark:border-slate-600 ${
                i === index
                  ? 'scale-125 bg-blue-600'
                  : 'bg-white hover:bg-slate-200 dark:bg-slate-700'
              }`}
            />
          ))}
        </div>

        {/* ---------------- Bottom: compact description box ---------------- */}
        <div className="mx-auto mt-4 max-w-2xl flex items-center justify-center">
          <button className="hero-btn w-full sm:w-auto px-7 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-pixel text-sm sm:text-base uppercase tracking-wider border-4 border-slate-900 dark:border-slate-200 shadow-[5px_5px_0px_#0f172a] dark:shadow-[5px_5px_0px_#cbd5e1] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer">
            Vote
          </button>
          {/* <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: dir > 0 ? 14 : -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: dir > 0 ? -14 : 14 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="rounded-xl border-[3px] border-slate-900 bg-white p-3 shadow-[5px_5px_0px_#0f172a] sm:p-4 dark:border-slate-700 dark:bg-slate-800 dark:shadow-[5px_5px_0px_#020617]"
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 className="font-pixel text-[9px] uppercase tracking-widest text-blue-600 sm:text-[10px] dark:text-blue-400">
                  Description
                </h3>
                <span className="hidden h-3 w-px bg-slate-300 sm:inline-block dark:bg-slate-600" />
                {active.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded border-2 border-slate-900 bg-white px-1.5 py-0.5 font-pixel text-[8px] uppercase tracking-wider text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                  >
                    <span
                      className="h-1.5 w-1.5 border border-slate-900"
                      style={{ backgroundColor: active.color }}
                    />
                    {tag}
                  </span>
                ))}
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-900 first-letter:text-base first-letter:font-bold sm:text-sm sm:first-letter:text-lg dark:text-slate-100">
                {active.description}
              </p>
            </motion.div>
          </AnimatePresence> */}
        </div>
      </main>
    </section>
  );
}