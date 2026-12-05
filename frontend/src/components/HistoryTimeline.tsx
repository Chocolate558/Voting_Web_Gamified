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

  // Tracks when the last card starts leaving the top of the viewport
  const { scrollYProgress: lastCardExitProgress } = useScroll({
    target: lastCardWrapper,
    offset: ['start start', 'end start'],
  });

  // Fades out quickly right as the user scrolls a little past the last card
  const headingOpacity = useTransform(lastCardExitProgress, [0.0, 0.2], [1, 0]);
  const headingY = useTransform(lastCardExitProgress, [0.0, 0.2], [0, -16]);

  return (
    <section ref={container} className="mb-[15vh] sm:mb-[20vh] px-4 sm:px-6">
      <motion.h1
        style={{ opacity: headingOpacity, y: headingY }}
        className="sticky top-16 sm:top-18 z-20 mx-auto py-2 sm:py-3 text-center text-2xl sm:text-3xl md:text-4xl font-bold tracking-wide text-gray-800 dark:text-gray-300 pointer-events-none"
      >
        Our University History
      </motion.h1>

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
  year
}: CardComponentProps) {
  const scale = useTransform(progress, [i * 0.2, 1], [1, targetScale]);

  const imgStart = Math.max(0, (i - 0.5) / total);
  const imgEnd = Math.min(1, (i + 0.5) / total);
  const imageScale = useTransform(progress, [imgStart, imgEnd], [1.6, 1]);

  // const chapterNumber = String(i + 1).padStart(2, '0');
  // const totalNumber = String(total).padStart(2, '0');

  return (
    <div
      ref={wrapperRef}
      className="min-h-screen flex items-center justify-center sticky top-14 sm:top-16 py-6"
    >
      <motion.div
        className="flex flex-col relative w-full max-w-5xl md:h-125 rounded-2xl p-4 sm:p-6 md:p-10 origin-top will-change-transform border-3 sm:border-4 border-slate-900 dark:border-slate-700 shadow-[6px_6px_0px_#0f172a] md:shadow-[10px_10px_0px_#0f172a] dark:shadow-[6px_6px_0px_#020617] md:dark:shadow-[10px_10px_0px_#020617] top-[calc(var(--card-index)*10px)] md:top-[calc(var(--card-index)*20px)]"
        style={
          {
            backgroundColor: color,
            scale,
            '--card-index': i,
          } as MotionStyle & { '--card-index': number }
        }
      >
        {/* Header bar */}
        <div className="mb-4 sm:mb-6 flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-4 rounded-xl border-2 border-slate-900 bg-white px-3.5 py-2.5 sm:px-5 sm:py-3 shadow-[3px_3px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[3px_3px_0px_#020617]">
          <span className="font-pixel text-[11px] sm:text-[12px] uppercase tracking-widest text-blue-600 dark:text-blue-400 shrink-0">
            {year}
          </span>
          <span className="hidden sm:inline-block h-4 w-px bg-slate-300 dark:bg-slate-600" />
          <h2 className="w-full sm:w-auto flex-1 text-base sm:text-lg md:text-[22px] font-bold uppercase tracking-wide text-slate-900 dark:text-slate-100 leading-snug">
            {title}
          </h2>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col-reverse md:flex-row gap-4 sm:gap-6 min-h-0">
          {/* Description column */}
          <div className="flex w-full md:w-[40%] flex-col gap-3 sm:gap-4">
            <div className="flex-1 rounded-xl border-2 border-slate-900 bg-white p-4 sm:p-5 shadow-[3px_3px_0px_#0f172a] sm:shadow-[4px_4px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[3px_3px_0px_#020617] sm:dark:shadow-[4px_4px_0px_#020617]">
              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-900 first-letter:text-lg sm:first-letter:text-[22px] first-letter:font-bold dark:text-slate-100">
                {description}
              </p>
            </div>

            {/* <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center sm:justify-start gap-2 w-full sm:w-auto sm:self-start rounded-lg border-2 border-slate-900 bg-white px-4 py-2.5 sm:py-2 font-pixel text-[10px] uppercase tracking-wider text-slate-900 shadow-[3px_3px_0px_#0f172a] transition-all duration-150 hover:-translate-y-0.5 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[3px_3px_0px_#020617] dark:hover:bg-slate-700"
            >
              See more
              <svg
                width="16"
                height="10"
                viewBox="0 0 22 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M21.5303 6.53033C21.8232 6.23744 21.8232 5.76256 21.5303 5.46967L16.7574 0.696699C16.4645 0.403806 15.9896 0.403806 15.6967 0.696699C15.4038 0.989592 15.4038 1.46447 15.6967 1.75736L19.9393 6L15.6967 10.2426C15.4038 10.5355 15.4038 11.0104 15.6967 11.3033C15.9896 11.5962 16.4645 11.5962 16.7574 11.3033L21.5303 6.53033ZM0 6.75L21 6.75V5.25L0 5.25L0 6.75Z"
                  fill="currentColor"
                />
              </svg>
            </a> */}
          </div>

          {/* Image column */}
          <div className="relative h-44 sm:h-56 md:h-full w-full md:w-[60%] overflow-hidden rounded-xl border-3 sm:border-4 border-slate-900 shadow-[3px_3px_0px_#0f172a] sm:shadow-[4px_4px_0px_#0f172a] dark:border-slate-700 dark:shadow-[3px_3px_0px_#020617] sm:dark:shadow-[4px_4px_0px_#020617]">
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