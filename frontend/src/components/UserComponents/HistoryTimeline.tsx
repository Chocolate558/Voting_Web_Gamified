import { useTransform, useScroll, motion, MotionValue, type MotionStyle } from 'framer-motion';
import { useRef } from 'react';

interface TimelineItem {
  title: string;
  description: string;
  src: string;
  color: string;
  url: string;
  year: number;
}

interface CardProps extends TimelineItem {
  i: number;
  total: number;
  progress: MotionValue<number>;
  targetScale: number;
}

const data: TimelineItem[] = [
  {
    title: 'Origins',
    description:
      'Engineering teaching in Rangoon began as a Department of Engineering under the University of Rangoon; this traceable origin dates back to the 1920s.',
    src: 'rock.jpg',
    url: 'https://www.ignant.com/2023/03/25/ad2186-matthias-leidingers-photographic-exploration-of-awe-and-wonder/',
    color: '#BBACAF',
    year: 1920,
  },
  {
    title: 'BIT — Gyogone campus',
    description:
      'Opened in the early 1960s at Gyogone, establishing a dedicated technological faculty apart from Rangoon University.',
    src: 'tree.jpg',
    url: 'https://www.ignant.com/2022/09/30/clement-chapillon-questions-geographical-and-mental-isolation-with-les-rochers-fauves/',
    color: '#977F6D',
    year: 1961,
  },
  {
    title: 'Birth of RIT',
    description:
      'Renamed RIT and made an independent institute in the mid-1960s, formally becoming the country’s primary engineering university.',
    src: 'water.jpg',
    url: 'https://www.ignant.com/2023/10/28/capturing-balis-many-faces-zissou-documents-the-sacred-and-the-mundane-of-a-fragile-island/',
    color: '#C2491D',
    year: 1964,
  },
  {
    title: 'BIT - RIT - YIT - YTU',
    description:
      'RIT became YIT around 1990 and was later retitled Yangon Technological University (YTU) in the late 1990s.',
    src: 'water.jpg',
    url: 'https://www.ignant.com/2023/10/28/capturing-balis-many-faces-zissou-documents-the-sacred-and-the-mundane-of-a-fragile-island/',
    color: '#069494',
    year: 1990,
    
  },
  {
    title: 'Establishment of CEIT Department',
    description:
      'Formally established in 2012, CEIT launched a six-year B.E. (CEIT) program for high-scoring matriculation students.',
    src: 'water.jpg',
    url: 'https://www.ignant.com/2023/10/28/capturing-balis-many-faces-zissou-documents-the-sacred-and-the-mundane-of-a-fragile-island/',
    color: '#B91832',
    year: 2012,
  },
];

export default function HistoryTimeline() {
  const container = useRef<HTMLElement>(null);
  const lastCardWrapper = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: container,
    offset: ['start start', 'end end'],
  });

  // Tracks when the last card enters/leaves the top of the viewport
  const { scrollYProgress: lastCardExitProgress } = useScroll({
    target: lastCardWrapper,
    offset: ['start start', 'end start'],
  });

  // Hide the heading quickly as the last card scrolls past,
  // and keep it hidden when scrolling up until the cards are back in view
  const headingOpacity = useTransform(lastCardExitProgress, [0.0, 0.15], [1, 0]);
  const headingY = useTransform(lastCardExitProgress, [0.0, 0.15], [0, -16]);

  return (
    <section ref={container} className="mb-[15vh] sm:mb-[20vh] px-4 sm:px-6">
      <motion.div
        style={{ opacity: headingOpacity, y: headingY }}
        className="sticky top-12 z-20 mx-auto max-w-2xl py-2 sm:py-3 text-center pointer-events-none will-change-[opacity,transform]"
      >
        <span className="inline-block rounded-md border-2 border-slate-900 bg-white px-2.5 py-0.5 font-pixel text-[10px] sm:text-xs uppercase tracking-widest text-blue-600 shadow-[2px_2px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400 dark:shadow-[2px_2px_0px_#020617]">
          1920 — Present • Chronicle
        </span>
        <h1 className="mt-1.5 text-2xl sm:text-3xl md:text-4xl font-bold tracking-wide text-slate-900 dark:text-slate-100">
          Our University History
        </h1>
        <p className="mt-0.5 block text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          From Rangoon’s early engineering roots to CEIT today
        </p>
      </motion.div>

      <div className="relative z-30 -mt-30 sm:-mt-10">
        {data.map((project, i) => {
          const targetScale = 1 - (data.length - i) * 0.04;
          const isLast = i === data.length - 1;
          return (
            <Card
              key={`p_${i}`}
              i={i}
              total={data.length}
              {...project}
              progress={scrollYProgress}
              targetScale={targetScale}
              wrapperRef={isLast ? lastCardWrapper : undefined}
              year={project.year}
            />
          );
        })}
      </div>
    </section>
  );
}

interface CardComponentProps extends CardProps {
  wrapperRef?: React.RefObject<HTMLDivElement | null>;
}

function Card({
  i,
  total,
  title,
  description,
  src,
  color,
  progress,
  targetScale,
  wrapperRef,
  year,
}: CardComponentProps) {
  const scale = useTransform(progress, [i * 0.2, 1], [1, targetScale]);

  const imgStart = Math.max(0, (i - 0.5) / total);
  const imgEnd = Math.min(1, (i + 0.5) / total);
  const imageScale = useTransform(progress, [imgStart, imgEnd], [1.6, 1]);

  return (
    <div
      ref={wrapperRef}
      className="min-h-screen flex items-center justify-center sticky top-8 sm:top-20 py-4 sm:py-6"
    >
      <motion.div
        className="flex flex-col relative w-full max-w-5xl h-110 sm:h-120 md:h-125 rounded-2xl p-3.5 sm:p-6 md:p-10 origin-top will-change-transform border-3 sm:border-4 border-slate-900 dark:border-slate-700 shadow-[6px_6px_0px_#0f172a] md:shadow-[10px_10px_0px_#0f172a] dark:shadow-[6px_6px_0px_#020617] md:dark:shadow-[10px_10px_0px_#020617] top-[calc(var(--card-index)*14px)] sm:top-[calc(var(--card-index)*18px)] md:top-[calc(var(--card-index)*20px)]"
        style={
          {
            backgroundColor: color,
            scale,
            '--card-index': i,
          } as MotionStyle & { '--card-index': number }
        }
      >
        {/* Header bar */}
        <div className="mb-2.5 sm:mb-6 flex items-center gap-2 sm:gap-4 rounded-xl border-2 border-slate-900 bg-white px-3 py-2 sm:px-5 sm:py-3 shadow-[3px_3px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[3px_3px_0px_#020617] shrink-0">
          <span className="font-pixel text-[11px] sm:text-[12px] uppercase tracking-widest text-blue-600 dark:text-blue-400 shrink-0">
            {year}
          </span>
          <span className="h-4 w-px bg-slate-300 dark:bg-slate-600 shrink-0" />
          <h2 className="flex-1 truncate sm:whitespace-normal text-sm sm:text-lg md:text-[22px] font-bold uppercase tracking-wide text-slate-900 dark:text-slate-100 leading-snug">
            {title}
          </h2>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col-reverse md:flex-row gap-2.5 sm:gap-6 min-h-0">
          {/* Description column */}
          <div className="flex w-full md:w-[40%] flex-col min-h-0 flex-1 md:flex-initial">
            <div className="flex-1 overflow-y-auto rounded-xl border-2 border-slate-900 bg-white p-3 sm:p-5 shadow-[3px_3px_0px_#0f172a] sm:shadow-[4px_4px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[3px_3px_0px_#020617] sm:dark:shadow-[4px_4px_0px_#020617]">
              <p className="text-[13px] min-[400px]:text-[15px] leading-relaxed text-slate-900 first-letter:text-base sm:first-letter:text-[22px] first-letter:font-bold dark:text-slate-100 overflow-y-hidden">
                {description}
              </p>
            </div>
          </div>

          {/* Image column */}
          <div className="relative h-57 sm:h-55 md:h-full w-full md:w-[60%] shrink-0 overflow-hidden rounded-xl border-3 sm:border-4 border-slate-900 shadow-[3px_3px_0px_#0f172a] sm:shadow-[4px_4px_0px_#0f172a] dark:border-slate-700 dark:shadow-[3px_3px_0px_#020617] sm:dark:shadow-[4px_4px_0px_#020617]">
            <motion.div
              className="h-full w-full bg-amber-400 will-change-transform"
              style={{ scale: imageScale }}
            >
              <img
                src={src}
                alt={title}
                className="h-full w-full object-cover"
              />
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}