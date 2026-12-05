import {
  Fragment,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  motion,
  motionValue,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import ScrollReveal from '../../utils/ScrollReveal';

interface EventItem {
  title: string;
  date: string;
  description: string;
  tag: string;
  image: string;
}

const EVENTS: EventItem[] = [
  {
    title: 'Fresher Welcome',
    date: 'JAN',
    description:
      'Kick off the academic year with games, performances, and a hall full of new faces.',
    tag: 'Flagship',
    image:
      'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Tech Talks',
    date: 'MAR',
    description:
      'Senior students and alumni share what the tech industry really looks like.',
    tag: 'Talks',
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Code Sprint',
    date: 'JUN',
    description: 'A one-day hackathon — form a team, ship something, win prizes.',
    tag: 'Hackathon',
    image:
      'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Club Fair',
    date: 'SEP',
    description: 'Meet every CEIT club under one roof and find your people.',
    tag: 'Community',
    image:
      'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Farewell Night',
    date: 'DEC',
    description: 'Send off our graduating seniors with a night to remember.',
    tag: 'Farewell',
    image:
      'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=900&q=80',
  },
];

const DESKTOP_QUERY = '(min-width: 640px)';

const subscribeDesktop = (onChange: () => void) => {
  const mql = window.matchMedia(DESKTOP_QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
};
const getDesktopSnapshot = () => window.matchMedia(DESKTOP_QUERY).matches;
const getServerSnapshot = () => false;

function useIsDesktop() {
  return useSyncExternalStore(subscribeDesktop, getDesktopSnapshot, getServerSnapshot);
}

export default function Events() {
  const isDesktop = useIsDesktop();
  return isDesktop ? <DesktopEvents /> : <MobileEvents />;
}

type Point = { x: number; y: number };

const DESKTOP_SEGMENT_COUNT = EVENTS.length + 1;

function useMotionValues(count: number) {
  const ref = useRef<ReturnType<typeof motionValue<number>>[]>([]);
  if (ref.current.length !== count) {
    ref.current = Array.from({ length: count }, () => motionValue(0));
  }
  return ref.current;
}

function DesktopEvents() {
  const containerRef = useRef<HTMLDivElement>(null);
  const startDotRef = useRef<HTMLDivElement | null>(null);
  const endDotRef = useRef<HTMLDivElement | null>(null);

  const leftDotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rightDotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);

  const [dims, setDims] = useState({ width: 0, height: 0 });
  const [paths, setPaths] = useState<string[]>([]);
  const [ranges, setRanges] = useState<{ start: number; end: number }[]>([]);

  const pathMVs = useMotionValues(DESKTOP_SEGMENT_COUNT);

  const arrowX = useMotionValue(0);
  const arrowY = useMotionValue(0);
  const arrowAngle = useMotionValue(0);
  const arrowOpacity = useMotionValue(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.3'],
  });

  useEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      const startEl = startDotRef.current;
      const endEl = endDotRef.current;
      if (!container || !startEl || !endEl) return;

      const cRect = container.getBoundingClientRect();

      const centerOf = (el: HTMLElement): Point => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - cRect.left + r.width / 2,
          y: r.top - cRect.top + r.height / 2,
        };
      };

      const startPt = centerOf(startEl);
      const endPt = centerOf(endEl);

      const innerPoints: Point[] = [];
      for (let i = 0; i < EVENTS.length; i++) {
        const isLeft = i % 2 === 0;
        const innerEl = isLeft ? rightDotRefs.current[i] : leftDotRefs.current[i];
        if (!innerEl) return;
        innerPoints.push(centerOf(innerEl));
      }

      setDims({ width: cRect.width, height: cRect.height });

      const curve = (a: Point, b: Point) => {
        const midY = (a.y + b.y) / 2;
        return `M ${a.x},${a.y} C ${a.x},${midY} ${b.x},${midY} ${b.x},${b.y}`;
      };

      const builtPaths: string[] = [];
      builtPaths.push(curve(startPt, innerPoints[0]));
      for (let i = 0; i < innerPoints.length - 1; i++) {
        builtPaths.push(curve(innerPoints[i], innerPoints[i + 1]));
      }
      builtPaths.push(curve(innerPoints[innerPoints.length - 1], endPt));

      setPaths(builtPaths);
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    if (paths.length === 0) return;
    const lens = pathRefs.current
      .slice(0, paths.length)
      .map((p) => p?.getTotalLength() ?? 0);
    const total = lens.reduce((a, b) => a + b, 0);
    if (total === 0) return;

    const next: { start: number; end: number }[] = [];
    let cum = 0;
    for (const len of lens) {
      const start = cum / total;
      cum += len;
      next.push({ start, end: cum / total });
    }
    setRanges(next);
  }, [paths]);

  useEffect(() => {
    if (ranges.length === 0) return;

    const update = (v: number) => {
      ranges.forEach((r, i) => {
        const local = Math.max(0, Math.min(1, (v - r.start) / (r.end - r.start)));
        pathMVs[i]?.set(local);
      });

      if (v <= 0) {
        arrowOpacity.set(0);
        return;
      }
      arrowOpacity.set(1);

      let idx = ranges.length - 1;
      for (let i = 0; i < ranges.length; i++) {
        if (v >= ranges[i].start && v <= ranges[i].end) {
          idx = i;
          break;
        }
      }

      const path = pathRefs.current[idx];
      if (!path) return;

      const len = path.getTotalLength();
      const r = ranges[idx];
      const local = Math.max(0, Math.min(1, (v - r.start) / (r.end - r.start)));
      const dist = local * len;

      const pt = path.getPointAtLength(dist);
      const ptNext = path.getPointAtLength(Math.min(dist + 1.5, len));
      const angle = (Math.atan2(ptNext.y - pt.y, ptNext.x - pt.x) * 180) / Math.PI;

      arrowX.set(pt.x);
      arrowY.set(pt.y);
      arrowAngle.set(angle);
    };

    update(scrollYProgress.get());
    return scrollYProgress.on('change', update);
  }, [ranges, scrollYProgress, pathMVs, arrowX, arrowY, arrowAngle, arrowOpacity]);

  return (
    <section
      id="events"
      className="w-full px-6 py-24 transition-colors duration-300 dark:bg-gray-950"
    >
      <div className="mx-auto max-w-5xl">
        <ScrollReveal>
          <div className="mb-20 text-center">
            <p className="mb-4 font-pixel text-[10px] uppercase tracking-widest text-blue-600 dark:text-blue-400">
              What&apos;s On
            </p>
            <h2 className="mb-6 text-4xl font-bold tracking-tight text-gray-900 dark:text-white md:text-5xl">
              Events Through the Year
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-gray-700 dark:text-gray-300">
              From the first hello to the last goodbye — here&apos;s the year,
              one milestone at a time.
            </p>
          </div>
        </ScrollReveal>

        <div ref={containerRef} className="relative">
          {dims.width > 0 && (
            <svg
              className="pointer-events-none absolute inset-0 z-0 block md:z-10"
              width={dims.width}
              height={dims.height}
              viewBox={`0 0 ${dims.width} ${dims.height}`}
              style={{ overflow: 'visible' }}
              aria-hidden
            >
              <defs>
                {paths.map((d, i) => (
                  <mask key={i} id={`trail-mask-${i}`} maskUnits="userSpaceOnUse">
                    <motion.path
                      d={d}
                      fill="none"
                      stroke="white"
                      strokeWidth="24"
                      strokeLinecap="round"
                      style={{ pathLength: pathMVs[i] }}
                    />
                  </mask>
                ))}
              </defs>

              {paths.map((d, i) => (
                <Fragment key={i}>
                  <path
                    ref={(el) => {
                      pathRefs.current[i] = el;
                    }}
                    d={d}
                    fill="none"
                    strokeWidth="2.5"
                    strokeDasharray="0.5 9"
                    strokeLinecap="round"
                    opacity="0.5"
                    className="stroke-slate-500 dark:stroke-slate-500"
                  />
                  <path
                    d={d}
                    fill="none"
                    strokeWidth="2.5"
                    strokeDasharray="0.5 9"
                    strokeLinecap="round"
                    className="stroke-blue-600 dark:stroke-blue-400"
                    mask={`url(#trail-mask-${i})`}
                  />
                </Fragment>
              ))}

              <motion.g
                style={{ x: arrowX, y: arrowY, rotate: arrowAngle, opacity: arrowOpacity }}
              >
                <polygon
                  points="-9,-6 8,0 -9,6"
                  fill="white"
                  stroke="#0f172a"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </motion.g>
            </svg>
          )}

          <div className="mb-14 flex justify-center md:mb-16">
            <div
              ref={startDotRef}
              className="z-20 h-4 w-4 rounded-full border-2 border-slate-900 bg-blue-500 shadow-[2px_2px_0px_#0f172a] dark:border-slate-600 dark:bg-blue-400 dark:shadow-[2px_2px_0px_#020617]"
            />
          </div>

          <div className="relative flex flex-col gap-20 sm:gap-28">
            {EVENTS.map((event, i) => {
              const isLeft = i % 2 === 0;
              return (
                <ScrollReveal key={event.title} delay={i * 0.05}>
                  <div className={`flex ${isLeft ? '' : 'sm:justify-end'}`}>
                    <div className="relative w-full sm:w-[42%]">
                      <EventCard event={event} />
                      <div
                        ref={(el) => {
                          leftDotRefs.current[i] = el;
                        }}
                        className={`z-20 absolute top-1/2 -left-2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-slate-900 bg-white shadow-[2px_2px_0px_#0f172a] dark:border-slate-600 dark:bg-slate-100 dark:shadow-[2px_2px_0px_#020617] ${
                          isLeft ? 'sm:hidden' : ''
                        }`}
                      />
                      <div
                        ref={(el) => {
                          rightDotRefs.current[i] = el;
                        }}
                        className={`z-20 absolute top-1/2 -right-2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-slate-900 bg-white shadow-[2px_2px_0px_#0f172a] dark:border-slate-600 dark:bg-slate-100 dark:shadow-[2px_2px_0px_#020617] ${
                          isLeft ? '' : 'sm:hidden'
                        }`}
                      />
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>

          <div className="mt-20 flex flex-col items-center">
            <div
              ref={endDotRef}
              className="z-20 mb-3 h-4 w-4 rounded-full border-2 border-slate-900 bg-blue-500 shadow-[2px_2px_0px_#0f172a] dark:border-slate-600 dark:bg-blue-400 dark:shadow-[2px_2px_0px_#020617]"
            />
            <span className="z-20 rounded-lg border-2 border-slate-900 bg-white px-4 py-2 font-pixel text-xs uppercase tracking-widest text-slate-900 shadow-[4px_4px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:shadow-[4px_4px_0px_#020617]">
              Semester End
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function MobileEvents() {
  const containerRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [railHeight, setRailHeight] = useState(0);
  const reduceMotion = useReducedMotion();

  // Progress 0 → 1 as the container scrolls from just-entered to near-exit.
  // `start 0.8` → top of container reaches 80% of viewport
  // `end 0.5`   → bottom of container reaches 50% of viewport (still visible)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.5'],
  });

  // Arrow travels from rail top (0) to rail bottom (railHeight)
  const arrowY = useTransform(scrollYProgress, [0, 1], [0, railHeight]);

  useEffect(() => {
    const measure = () => {
      if (railRef.current) setRailHeight(railRef.current.offsetHeight);
    };
    measure();

    const ro = new ResizeObserver(measure);
    if (railRef.current) ro.observe(railRef.current);
    return () => ro.disconnect();
  }, []);

  return (
    <section
      id="events"
      className="w-full px-5 py-20 transition-colors duration-300 dark:bg-gray-950"
    >
      <div className="mx-auto max-w-md">
        {/* Header */}
        <header className="mb-12 text-center">
          <p className="mb-3 font-pixel text-[10px] uppercase tracking-widest text-blue-600 dark:text-blue-400">
            What&apos;s On
          </p>
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Events Through the Year
          </h2>
          <p className="text-[15px] text-gray-700 dark:text-gray-300">
            From the first hello to the last goodbye — here&apos;s the year,
            one milestone at a time.
          </p>
        </header>

        <div ref={containerRef} className="relative">
          {/* Rail: thin vertical spine the arrow travels down */}
          <div
            ref={railRef}
            className="absolute left-2.25 top-2 bottom-2 w-0.5"
            aria-hidden
          >
            {/* Gray base (full length) */}
            <div className="absolute inset-0 bg-slate-300 dark:bg-slate-700" />

            {/* Blue trail grows from top as user scrolls */}
            <motion.div
              className="absolute inset-0 origin-top bg-blue-500 dark:bg-blue-400"
              style={{ scaleY: scrollYProgress }}
            />

            {/* Traveling arrow — translateY only */}
            {railHeight > 0 && (
              <motion.div
                className="absolute -left-1.75 top-0 z-30 h-4 w-4"
                style={{ y: arrowY }}
              >
                <ArrowDown />
              </motion.div>
            )}
          </div>

          {/* Start marker */}
          <div className="relative pb-8 pl-10">
            <span className="absolute left-0.5 top-2 h-4 w-4 rounded-full border-2 border-slate-900 bg-blue-500 shadow-[2px_2px_0px_#0f172a] dark:border-slate-600 dark:bg-blue-400 dark:shadow-[2px_2px_0px_#020617]" />
            <p className="pt-2.5 font-pixel text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Start of Year
            </p>
          </div>

          {/* Cards */}
          <ol>
            {EVENTS.map((event, i) => (
              <MobileEventItem
                key={event.title}
                event={event}
                index={i}
                reduceMotion={!!reduceMotion}
              />
            ))}
          </ol>

          {/* End marker */}
          <div className="relative pt-3 pl-10">
            <span className="absolute left-0.5 top-3 h-4 w-4 rounded-full border-2 border-slate-900 bg-blue-500 shadow-[2px_2px_0px_#0f172a] dark:border-slate-600 dark:bg-blue-400 dark:shadow-[2px_2px_0px_#020617]" />
            <span className="inline-block rounded-lg border-2 border-slate-900 bg-white px-3.5 py-1.5 font-pixel text-[10px] uppercase tracking-widest text-slate-900 shadow-[3px_3px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:shadow-[3px_3px_0px_#020617]">
              Semester End
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

interface MobileEventItemProps {
  event: EventItem;
  index: number;
  reduceMotion: boolean;
}

function MobileEventItem({ event, index, reduceMotion }: MobileEventItemProps) {
  return (
    <li className="relative pb-10 pl-10">
      {/* Waypoint dot on the rail */}
      <span
        aria-hidden
        className="absolute left-0.5 top-3 h-4 w-4 rounded-full border-2 border-slate-900 bg-white shadow-[2px_2px_0px_#0f172a] dark:border-slate-600 dark:bg-slate-800 dark:shadow-[2px_2px_0px_#020617]"
      />

      {/* Card reveal — one-shot, no scroll listener */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15, margin: '0px 0px -40px 0px' }}
        transition={{
          duration: 0.4,
          ease: [0.22, 1, 0.36, 1],
          delay: Math.min(index, 3) * 0.04,
        }}
      >
        <EventCard event={event} />
      </motion.div>
    </li>
  );
}

function ArrowDown() {
  return (
    <svg viewBox="0 0 20 20" className="h-full w-full">
      <polygon
        points="10,18 2,8 18,8"
        fill="white"
        stroke="#0f172a"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}


function EventCard({ event }: { event: EventItem }) {
  return (
    <article className="overflow-hidden rounded-xl border-2 border-slate-900 bg-white shadow-[6px_6px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[6px_6px_0px_#020617]">
      <div className="relative h-44">
        <img
          src={event.image}
          alt={event.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/30 to-transparent" />

        <span className="absolute left-3 top-3 rounded-md border-2 border-slate-900 bg-[#FBBF24] px-2.5 py-1 font-pixel text-[10px] uppercase tracking-wider text-slate-900 shadow-[2px_2px_0px_#0f172a]">
          {event.date}
        </span>

        <span className="absolute right-3 top-3 rounded-md border-2 border-slate-900 bg-white/95 px-2 py-1 font-pixel text-[9px] uppercase tracking-wider text-slate-700 shadow-[2px_2px_0px_#0f172a]">
          {event.tag}
        </span>
      </div>

      <div className="p-5">
        <h3 className="mb-2 text-xl font-bold text-slate-900 dark:text-slate-100">
          {event.title}
        </h3>
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {event.description}
        </p>
      </div>
    </article>
  );
}