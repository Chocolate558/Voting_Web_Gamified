// Events.tsx
import { Fragment, useEffect, useRef, useState } from 'react';
import { motion, motionValue, useMotionValue, useScroll } from 'framer-motion';
import ScrollReveal from '../utils/ScrollReveal';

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

// Mobile path count: 2N + 1 (under-card runs + side curves)
// Desktop path count: N + 1 (inner-dot wave)
const MAX_SEGMENTS = EVENTS.length * 2 + 1;

function useMotionValues(count: number) {
  const ref = useRef<ReturnType<typeof motionValue<number>>[]>([]);
  if (ref.current.length !== count) {
    ref.current = Array.from({ length: count }, () => motionValue(0));
  }
  return ref.current;
}

type Point = { x: number; y: number };
type CardNodes = { enter: Point; exit: Point };
type Range = { start: number; end: number };

export default function Events() {
  const containerRef = useRef<HTMLDivElement>(null);
  const startDotRef = useRef<HTMLDivElement | null>(null);
  const endDotRef = useRef<HTMLDivElement | null>(null);

  const leftDotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rightDotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);

  const [dims, setDims] = useState({ width: 0, height: 0 });
  const [paths, setPaths] = useState<string[]>([]);
  const [cardNodes, setCardNodes] = useState<CardNodes[]>([]);
  const [ranges, setRanges] = useState<Range[]>([]);

  const pathMVs = useMotionValues(MAX_SEGMENTS);

  const arrowX = useMotionValue(0);
  const arrowY = useMotionValue(0);
  const arrowAngle = useMotionValue(0);
  const arrowOpacity = useMotionValue(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.3'],
  });

  /* ── 1. Measure start, card entry/exit points, and end ────── */
  useEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      const startEl = startDotRef.current;
      const endEl = endDotRef.current;
      if (!container || !startEl || !endEl) return;

      const cRect = container.getBoundingClientRect();
      const isMobile = window.innerWidth < 640;

      const centerOf = (el: HTMLElement): Point => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - cRect.left + r.width / 2,
          y: r.top - cRect.top + r.height / 2,
        };
      };

      const startPt = centerOf(startEl);
      const endPt = centerOf(endEl);

      // Same alternating enter/exit rule for BOTH breakpoints:
      // card 0: enter left,  exit right (= inner for a left-aligned card)
      // card 1: enter right, exit left  (= inner for a right-aligned card)
      // Note: on desktop the outer dot is hidden via md:hidden, so its
      // measured rect is 0×0. Only `exit` (always the inner dot) is used
      // when building desktop paths, so that's safe.
      const nodes: CardNodes[] = [];
      for (let i = 0; i < EVENTS.length; i++) {
        const leftEl = leftDotRefs.current[i];
        const rightEl = rightDotRefs.current[i];
        if (!leftEl || !rightEl) continue;

        const lPt = centerOf(leftEl);
        const rPt = centerOf(rightEl);
        const enterLeft = i % 2 === 0;
        nodes.push({
          enter: enterLeft ? lPt : rPt,
          exit: enterLeft ? rPt : lPt,
        });
      }

      if (nodes.length !== EVENTS.length) return;

      setDims({ width: cRect.width, height: cRect.height });
      setCardNodes(nodes);

      const builtPaths: string[] = [];

      if (isMobile) {
        /* ── Mobile: full grid — under-card runs + side curves ── */
        const curvePath = (a: Point, b: Point) => {
          const midY = (a.y + b.y) / 2;
          return `M ${a.x},${a.y} C ${a.x},${midY} ${b.x},${midY} ${b.x},${b.y}`;
        };
        const linePath = (a: Point, b: Point) =>
          `M ${a.x},${a.y} L ${b.x},${b.y}`;
        const sideCurvePath = (a: Point, b: Point) => {
          const midY = (a.y + b.y) / 2;
          const isLeftSide = a.x < cRect.width / 2;
          const bulgeX = isLeftSide
            ? Math.min(a.x, b.x) - 30
            : Math.max(a.x, b.x) + 30;
          return `M ${a.x},${a.y} C ${bulgeX},${midY} ${bulgeX},${midY} ${b.x},${b.y}`;
        };

        // 1) Start → card 0 enter
        builtPaths.push(curvePath(startPt, nodes[0].enter));

        // 2) For each card: straight under-card run, then visible side curve
        for (let i = 0; i < nodes.length; i++) {
          builtPaths.push(linePath(nodes[i].enter, nodes[i].exit));
          if (i < nodes.length - 1) {
            builtPaths.push(
              sideCurvePath(nodes[i].exit, nodes[i + 1].enter),
            );
          }
        }

        // 3) Last card exit → Semester End
        builtPaths.push(
          curvePath(nodes[nodes.length - 1].exit, endPt),
        );
      } else {
        /* ── Desktop: single inner-dot wave (original look) ── */
        // `exit` is always the inner dot:
        //   left-aligned card  → inner is on the right
        //   right-aligned card → inner is on the left
        const innerPoints = nodes.map((n) => n.exit);

        // Start → inner(0)
        {
          const a = startPt;
          const b = innerPoints[0];
          const midY = (a.y + b.y) / 2;
          builtPaths.push(
            `M ${a.x},${a.y} C ${a.x},${midY} ${b.x},${midY} ${b.x},${b.y}`,
          );
        }

        // inner(i) → inner(i+1)
        for (let i = 0; i < innerPoints.length - 1; i++) {
          const a = innerPoints[i];
          const b = innerPoints[i + 1];
          const midY = (a.y + b.y) / 2;
          builtPaths.push(
            `M ${a.x},${a.y} C ${a.x},${midY} ${b.x},${midY} ${b.x},${b.y}`,
          );
        }

        // inner(N-1) → Semester End
        {
          const a = innerPoints[innerPoints.length - 1];
          const b = endPt;
          const midY = (a.y + b.y) / 2;
          builtPaths.push(
            `M ${a.x},${a.y} C ${a.x},${midY} ${b.x},${midY} ${b.x},${b.y}`,
          );
        }
      }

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

  /* ── 2. Measure path lengths → derive scroll ranges ───────── */
  useEffect(() => {
    if (paths.length === 0) return;
    const lens = pathRefs.current
      .slice(0, paths.length)
      .map((p) => p?.getTotalLength() ?? 0);
    const total = lens.reduce((a, b) => a + b, 0);
    if (total === 0) return;

    const next: Range[] = [];
    let cum = 0;
    for (const len of lens) {
      const start = cum / total;
      cum += len;
      next.push({ start, end: cum / total });
    }
    setRanges(next);
  }, [paths]);

  /* ── 3. Drive trail + arrow along curves ──────────────────── */
  useEffect(() => {
    if (ranges.length === 0 || cardNodes.length === 0) return;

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

      let targetIndex = -1;
      for (let i = 0; i < ranges.length; i++) {
        if (v >= ranges[i].start && v <= ranges[i].end) {
          targetIndex = i;
          break;
        }
      }

      const idx = targetIndex === -1 ? ranges.length - 1 : targetIndex;
      const path = pathRefs.current[idx];
      if (!path) return;

      const len = path.getTotalLength();
      const r = ranges[idx];
      const local = Math.max(0, Math.min(1, (v - r.start) / (r.end - r.start)));
      const dist = local * len;

      const pt = path.getPointAtLength(dist);
      const ptNext = path.getPointAtLength(Math.min(dist + 1.5, len));
      const angle =
        (Math.atan2(ptNext.y - pt.y, ptNext.x - pt.x) * 180) / Math.PI;

      arrowX.set(pt.x);
      arrowY.set(pt.y);
      arrowAngle.set(angle);
    };

    update(scrollYProgress.get());
    return scrollYProgress.on('change', update);
  }, [ranges, cardNodes, scrollYProgress, pathMVs, arrowX, arrowY, arrowAngle, arrowOpacity]);

  return (
    <section
      id="events"
      className="w-full bg-gray-100 px-6 py-24 transition-colors duration-300 dark:bg-gray-950"
    >
      <div className="mx-auto max-w-5xl">
        {/* Header */}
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

        {/* Timeline */}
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
                  <mask
                    key={i}
                    id={`trail-mask-${i}`}
                    maskUnits="userSpaceOnUse"
                  >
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
                  {/* Gray dotted base */}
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
                  {/* Blue dotted trail */}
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

              {/* Arrow */}
              <motion.g
                style={{
                  x: arrowX,
                  y: arrowY,
                  rotate: arrowAngle,
                  opacity: arrowOpacity,
                }}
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

          {/* Start point in the middle of the page */}
          <div className="mb-14 flex justify-center md:mb-16">
            <div
              ref={startDotRef}
              className="z-20 h-4 w-4 rounded-full border-2 border-slate-900 bg-blue-500 shadow-[2px_2px_0px_#0f172a] dark:border-slate-600 dark:bg-blue-400 dark:shadow-[2px_2px_0px_#020617]"
            />
          </div>

          {/* Event cards */}
          <div className="relative flex flex-col gap-20 sm:gap-28">
            {EVENTS.map((event, i) => {
              const isLeft = i % 2 === 0;
              return (
                <ScrollReveal key={event.title} delay={i * 0.05}>
                  <div className={`flex ${isLeft ? '' : 'sm:justify-end'}`}>
                    <div className="relative w-full sm:w-[42%]">
                      <EventCard event={event} />
                      {/*
                        Left side anchor.
                        Left-aligned card → left dot is the OUTER edge → hide on desktop.
                        Right-aligned card → left dot is the INNER edge → show on desktop.
                      */}
                      <div
                        ref={(el) => {
                          leftDotRefs.current[i] = el;
                        }}
                        className={`z-20 absolute top-1/2 -left-2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-slate-900 bg-white shadow-[2px_2px_0px_#0f172a] dark:border-slate-600 dark:bg-slate-100 dark:shadow-[2px_2px_0px_#020617] ${
                          isLeft ? 'sm:hidden' : ''
                        }`}
                      />

                      {/*
                        Right side anchor.
                        Right-aligned card → right dot is the OUTER edge → hide on desktop.
                        Left-aligned card → right dot is the INNER edge → show on desktop.
                      */}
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

          {/* Semester End */}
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

function EventCard({ event }: { event: EventItem }) {
  return (
    <article className="overflow-hidden rounded-xl border-2 border-slate-900 bg-white shadow-[6px_6px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[6px_6px_0px_#020617]">
      <div className="relative h-44">
        <img
          src={event.image}
          alt={event.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-li-to-t from-black/30 to-transparent" />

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