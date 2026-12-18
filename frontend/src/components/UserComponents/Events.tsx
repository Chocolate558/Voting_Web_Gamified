// import React, { useRef, useState, useEffect } from "react";
// import {
//   motion,
//   useScroll,
//   useSpring,
//   useTransform,
//   useMotionValueEvent,
//   type MotionValue,
// } from "framer-motion";
// import ScrollReveal from "./ScrollReveal";

// interface EventMilestone {
//   id: string;
//   titleLine1: string;
//   titleLine2: string;
//   description: string;
//   date: string;
//   tag: string;
//   /** Scroll progress [0..1] where the icon should pop in */
//   progressAt: number;
//   badgeType: "bulb" | "cube" | "browser" | "ticket" | "star";
//   desktop: {
//     x: string;
//     y: number;
//     calloutRotate: number;
//     calloutOffsetX: number;
//     calloutOffsetY: number;
//   };
//   mobile: {
//     x: string;
//     y: number;
//   };
// }

// const EVENTS: EventMilestone[] = [
//   {
//     id: "fresher-welcome",
//     titleLine1: "FRESHER",
//     titleLine2: "WELCOME",
//     description:
//       "Kick off the academic year with games, performances, and a hall full of new faces.",
//     date: "JAN",
//     tag: "Flagship",
//     progressAt: 0.06,
//     badgeType: "bulb",
//     desktop: {
//       x: "69%",
//       y: 340,
//       calloutRotate: -3,
//       calloutOffsetX: -245,
//       calloutOffsetY: 46,
//     },
//     mobile: { x: "54%", y: 340 },
//   },
//   {
//     id: "tech-talks",
//     titleLine1: "TECH",
//     titleLine2: "TALKS",
//     description:
//       "Senior students and alumni share what the tech industry really looks like.",
//     date: "MAR",
//     tag: "Talks",
//     progressAt: 0.24,
//     badgeType: "browser",
//     desktop: {
//       x: "32%",
//       y: 600,
//       calloutRotate: 2.5,
//       calloutOffsetX: 155,
//       calloutOffsetY: 44,
//     },
//     mobile: { x: "42%", y: 600 },
//   },
//   {
//     id: "code-sprint",
//     titleLine1: "CODE",
//     titleLine2: "SPRINT",
//     description:
//       "A one-day hackathon — form a team, ship something, win prizes.",
//     date: "JUN",
//     tag: "Hackathon",
//     progressAt: 0.42,
//     badgeType: "cube",
//     desktop: {
//       x: "68%",
//       y: 800,
//       calloutRotate: -2,
//       calloutOffsetX: -245,
//       calloutOffsetY: 46,
//     },
//     mobile: { x: "58%", y: 800 },
//   },
//   {
//     id: "club-fair",
//     titleLine1: "CLUB",
//     titleLine2: "FAIR",
//     description: "Meet every CEIT club under one roof and find your people.",
//     date: "SEP",
//     tag: "Community",
//     progressAt: 0.62,
//     badgeType: "ticket",
//     desktop: {
//       x: "31%",
//       y: 1030,
//       calloutRotate: 2.5,
//       calloutOffsetX: 155,
//       calloutOffsetY: 44,
//     },
//     mobile: { x: "40%", y: 1030 },
//   },
//   {
//     id: "farewell-night",
//     titleLine1: "FAREWELL",
//     titleLine2: "NIGHT",
//     description: "Send off our graduating seniors with a night to remember.",
//     date: "DEC",
//     tag: "Farewell",
//     progressAt: 0.78,
//     badgeType: "star",
//     desktop: {
//       x: "59%",
//       y: 1170,
//       calloutRotate: -2,
//       calloutOffsetX: -170,
//       calloutOffsetY: 44,
//     },
//     mobile: { x: "56%", y: 1170 },
//   },
// ];

// // Desktop path (1440 x 1260) — starts at right portal, ends at left portal
// const DESKTOP_PATH =
//   "M 1416 120 " +
//   "C 1270 155, 1135 225, 1015 330 " +
//   "C 940 400, 995 495, 1065 460 " +
//   "C 1125 430, 1085 350, 975 345 " +
//   "C 780 340, 520 460, 460 600 " +
//   "C 410 720, 840 700, 980 800 " +
//   "C 1090 880, 520 920, 446 1030 " +
//   "C 380 1125, 220 1170, 24 1170";

// // Mobile path (430 x 1260) — starts at right portal, ends at left portal
// const MOBILE_PATH =
//   "M 414 140 " +
//   "C 245 190, 90 250, 110 340 " +
//   "C 130 430, 325 490, 310 600 " +
//   "C 295 700, 105 720, 120 800 " +
//   "C 135 880, 330 930, 310 1030 " +
//   "C 290 1120, 140 1165, 16 1170";

// function Portal({
//   cx,
//   cy,
//   side,
//   active,
// }: {
//   cx: number;
//   cy: number;
//   side: "right" | "left";
//   active?: boolean;
// }) {
//   return (
//     <motion.g
//       initial={false}
//       animate={{ scale: active ? 1.08 : 1 }}
//       transition={{ duration: 0.3, ease: "easeOut" }}
//       style={{ transformOrigin: `${cx}px ${cy}px` }}
//     >
//       <ellipse
//         cx={cx}
//         cy={cy}
//         rx={18}
//         ry={36}
//         fill="#FBF4EE"
//         stroke="#141414"
//         strokeWidth={3.5}
//       />
//       <ellipse
//         cx={side === "right" ? cx - 2 : cx + 2}
//         cy={cy}
//         rx={10}
//         ry={26}
//         fill="#FF5500"
//         stroke="#141414"
//         strokeWidth={2.5}
//       />
//     </motion.g>
//   );
// }

// function StickerBadge({ type }: { type: EventMilestone["badgeType"] }) {
//   const frameClass =
//     "inline-flex h-9 w-9 md:h-11 md:w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#141414] shadow-[2px_3px_0px_#F5C9B0]";

//   if (type === "bulb") {
//     return (
//       <div className={`${frameClass} bg-[#FBF4EE]`}>
//         <svg viewBox="0 0 48 48" className="h-6 w-6 md:h-7 md:w-7" fill="none">
//           <path
//             d="M24 7C16.8 7 11 12.8 11 20C11 25.1 14 29.5 18.3 31.6V36H29.7V31.6C34 29.5 37 25.1 37 20C37 12.8 31.2 7 24 7Z"
//             fill="#F6C8AE"
//             stroke="#141414"
//             strokeWidth="2.2"
//           />
//           <path
//             d="M19 24C19 18 29 18 29 24C29 27 22 27 22 22"
//             stroke="#FF5500"
//             strokeWidth="2.4"
//             strokeLinecap="round"
//           />
//           <rect
//             x="19"
//             y="36"
//             width="10"
//             height="5"
//             rx="1.5"
//             fill="#FF5500"
//             stroke="#141414"
//             strokeWidth="2"
//           />
//         </svg>
//       </div>
//     );
//   }

//   if (type === "browser") {
//     return (
//       <div className={`${frameClass} bg-[#F5D5C3]`}>
//         <div className="flex h-5 w-7 flex-col rounded-[3px] border border-[#141414] bg-[#FF5500]">
//           <div className="flex h-1.5 items-center gap-0.5 border-b border-[#141414] px-1">
//             <span className="h-0.5 w-0.5 rounded-full bg-[#141414]" />
//             <span className="h-0.5 w-0.5 rounded-full bg-[#141414]" />
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (type === "cube") {
//     return (
//       <div className={`${frameClass} -rotate-6 bg-[#F5D5C3]`}>
//         <span className="text-xs font-black tracking-tight text-[#141414] md:text-sm">
//           {"</>"}
//         </span>
//       </div>
//     );
//   }

//   if (type === "ticket") {
//     return (
//       <div className={`${frameClass} rotate-3 bg-[#F5D5C3]`}>
//         <svg viewBox="0 0 48 48" className="h-6 w-6 md:h-7 md:w-7" fill="none">
//           <path
//             d="M7 15h34v18H7z"
//             fill="#FBF4EE"
//             stroke="#141414"
//             strokeWidth="2.2"
//             strokeLinejoin="round"
//           />
//           <path
//             d="M17 15v18"
//             stroke="#141414"
//             strokeWidth="1.8"
//             strokeDasharray="2.5 2.5"
//             strokeLinecap="round"
//           />
//           <circle
//             cx="33"
//             cy="24"
//             r="2"
//             fill="#FF5500"
//             stroke="#141414"
//             strokeWidth="1.2"
//           />
//         </svg>
//       </div>
//     );
//   }

//   return (
//     <div className={`${frameClass} -rotate-3 bg-[#FF5500]`}>
//       <svg viewBox="0 0 48 48" className="h-6 w-6 md:h-7 md:w-7" fill="none">
//         <path
//           d="M24 6l5.4 11.2L42 18.6l-9 8.8 2.1 12.4L24 33.8 12.9 39.8 15 27.4 6 18.6l12.6-1.4z"
//           fill="#FBF4EE"
//           stroke="#141414"
//           strokeWidth="2.2"
//           strokeLinejoin="round"
//         />
//       </svg>
//     </div>
//   );
// }

// function MilestoneNode({
//   milestone,
//   smoothProgress,
//   isMobile,
// }: {
//   milestone: EventMilestone;
//   smoothProgress: MotionValue<number>;
//   isMobile: boolean;
// }) {
//   const leadWindow = 0.05;
//   const [active, setActive] = useState(
//     () => smoothProgress.get() >= milestone.progressAt - leadWindow
//   );

//   useMotionValueEvent(smoothProgress, "change", (v) => {
//     setActive((prev) => {
//       if (!prev && v >= milestone.progressAt - leadWindow) return true;
//       if (prev && v < milestone.progressAt - leadWindow - 0.03) return false;
//       return prev;
//     });
//   });

//   const targetSize = isMobile ? 36 : 44;
//   const targetGap = isMobile ? 6 : 10;
//   const pos = isMobile ? milestone.mobile : milestone.desktop;

//   const titleClass =
//     "font-black uppercase tracking-[-0.03em] text-black text-2xl md:text-3xl lg:text-4xl leading-none";

//   return (
//     <div
//       style={{ left: pos.x, top: pos.y }}
//       className="absolute z-20 -translate-x-1/2 -translate-y-1/2 select-none"
//     >
//       <div className="relative flex flex-col items-center md:items-start">
//         <div className="flex items-center">
//           <span className={titleClass}>{milestone.titleLine1}</span>

//           <motion.div
//             initial={false}
//             animate={
//               active
//                 ? {
//                     width: targetSize,
//                     height: targetSize,
//                     marginLeft: targetGap,
//                     marginRight: targetGap,
//                     opacity: 1,
//                     scale: 1,
//                   }
//                 : {
//                     width: 0,
//                     height: 0,
//                     marginLeft: 0,
//                     marginRight: 0,
//                     opacity: 0,
//                     scale: 0.4,
//                   }
//             }
//             transition={{ duration: 0.4, ease: "backOut" }}
//             className="flex shrink-0 items-center justify-center overflow-hidden"
//           >
//             <StickerBadge type={milestone.badgeType} />
//           </motion.div>

//           <span className={titleClass}>{milestone.titleLine2}</span>
//         </div>

//         {/* Shared card design for desktop and mobile */}
//         <motion.div
//           initial={false}
//           animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
//           transition={{
//             duration: 0.32,
//             delay: active ? 0.08 : 0,
//             ease: "easeOut",
//           }}
//           whileHover={{ scale: 1.03 }}
//           style={
//             isMobile
//               ? { rotate: 0 }
//               : {
//                   left: milestone.desktop.calloutOffsetX,
//                   top: milestone.desktop.calloutOffsetY,
//                   rotate: milestone.desktop.calloutRotate,
//                 }
//           }
//           className={
//             isMobile
//               ? "z-30 mt-2.5 w-56 max-w-[82vw] rounded-2xl border border-[#FF5500] bg-[#FBF4EE] px-4 py-3 text-left shadow-sm"
//               : "absolute w-60 rounded-2xl border border-[#FF5500] bg-[#FBF4EE]/95 px-4 py-3 shadow-sm backdrop-blur-xs"
//           }
//         >
//           <div className="mb-1 flex items-center gap-2">
//             <span className="rounded-full bg-[#FF5500] px-2 py-0.5 text-[12px] font-bold uppercase tracking-wider text-[#FBF4EE]">
//               {milestone.date}
//             </span>
//             <span className="text-[12px] font-semibold uppercase tracking-wider text-[#141414]/75">
//               {milestone.tag}
//             </span>
//           </div>
//           <p className="text-[12px] font-medium leading-snug text-[#141414]">
//             {milestone.description}
//           </p>
//         </motion.div>
//       </div>
//     </div>
//   );
// }


// export default function ScrollJourney() {
//   const containerRef = useRef<HTMLDivElement>(null);
//   const [isMobile, setIsMobile] = useState(false);
//   const [menuOpen, setMenuOpen] = useState(false);
//   const [endReached, setEndReached] = useState(false);

//   useEffect(() => {
//     const mq = window.matchMedia("(max-width: 767px)");
//     const update = () => setIsMobile(mq.matches);
//     update();
//     mq.addEventListener("change", update);
//     return () => mq.removeEventListener("change", update);
//   }, []);

//   const { scrollYProgress } = useScroll({
//     target: containerRef,
//     offset: ["start 100%", "end 60%"],
//   });

//   const smoothProgress = useSpring(scrollYProgress, {
//     stiffness: 75,
//     damping: 22,
//     mass: 0.4,
//     restDelta: 0.001,
//   });

//   const activePath = isMobile ? MOBILE_PATH : DESKTOP_PATH;
//   const viewBox = isMobile ? "0 0 430 1260" : "0 0 1440 1260";
//   const lineLength = useTransform(smoothProgress, [0, 1], [0, 1]);

//   useMotionValueEvent(smoothProgress, "change", (v) => {
//     setEndReached(v >= 0.96);
//   });

//   const startPortal = isMobile ? { cx: 414, cy: 140 } : { cx: 1416, cy: 120 };
//   const endPortal = isMobile ? { cx: 16, cy: 1170 } : { cx: 24, cy: 1170 };

//   return (
//     <div className="min-h-screen overflow-x-clip text-[#141414]">
//       <ScrollReveal>
//         <div className="text-center">
//           <p className="mb-4 font-pixel text-[10px] uppercase tracking-widest text-[#FF5500]">
//             What's On
//           </p>
//           <h2 className="mb-6 text-4xl font-bold tracking-tight text-[#141414] md:text-5xl">
//             Events Through the Year
//           </h2>
//           <p className="mx-auto max-w-2xl text-lg text-[#141414]/80">
//             From the first hello to the last goodbye — here's the year,
//             one milestone at a time.
//           </p>
//         </div>
//       </ScrollReveal>

//       {menuOpen && (
//         <div className="fixed inset-x-0 top-[72px] z-30 flex flex-col gap-3 border-b border-[#FF5500]/20 bg-[#FBF4EE] px-6 py-5 md:hidden">
//           <a
//             href="#work"
//             onClick={() => setMenuOpen(false)}
//             className="text-base font-bold"
//           >
//             Work
//           </a>
//           <a
//             href="#about"
//             onClick={() => setMenuOpen(false)}
//             className="text-base font-bold"
//           >
//             About us
//           </a>
//           <a
//             href="#contact"
//             onClick={() => setMenuOpen(false)}
//             className="text-base font-bold text-[#FF5500]"
//           >
//             Let's Talk
//           </a>
//         </div>
//       )}

//       <main
//         ref={containerRef}
//         className="relative mx-auto h-[1260px] w-full max-w-[1440px]"
//       >
//         <svg
//           viewBox={viewBox}
//           fill="none"
//           preserveAspectRatio="none"
//           className="pointer-events-none h-full w-full"
//         >
//           <path
//             d={activePath}
//             stroke="#FF5500"
//             strokeOpacity={0.22}
//             strokeWidth={isMobile ? 22 : 18}
//             strokeLinecap="round"
//             strokeLinejoin="round"
//           />

//           <motion.path
//             d={activePath}
//             stroke="#FF5500"
//             strokeWidth={isMobile ? 22 : 18}
//             strokeLinecap="round"
//             strokeLinejoin="round"
//             style={{ pathLength: lineLength }}
//           />

//           <Portal cx={startPortal.cx} cy={startPortal.cy} side="right" active />
//           <Portal
//             cx={endPortal.cx}
//             cy={endPortal.cy}
//             side="left"
//             active={endReached}
//           />
//         </svg>

//         {EVENTS.map((event) => (
//           <MilestoneNode
//             key={event.id}
//             milestone={event}
//             smoothProgress={smoothProgress}
//             isMobile={isMobile}
//           />
//         ))}
//       </main>
//     </div>
//   );
// }

import React, { useRef, useState, useEffect } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  type MotionValue,
} from "framer-motion";
import ScrollReveal from "./ScrollReveal";

interface EventMilestone {
  id: string;
  titleLine1: string;
  titleLine2: string;
  description: string;
  date: string;
  tag: string;
  /** Scroll progress [0..1] where the icon should pop in */
  progressAt: number;
  badgeType: "bulb" | "cube" | "browser" | "ticket" | "star";
  desktop: {
    x: string;
    y: number;
    calloutRotate: number;
    calloutOffsetX: number;
    calloutOffsetY: number;
  };
  mobile: {
    x: string;
    y: number;
  };
}

const EVENTS: EventMilestone[] = [
  {
    id: "fresher-welcome",
    titleLine1: "FRESHER",
    titleLine2: "WELCOME",
    description:
      "Kick off the academic year with games, performances, and a hall full of new faces.",
    date: "JAN",
    tag: "Flagship",
    progressAt: 0.06,
    badgeType: "bulb",
    desktop: {
      x: "69%",
      y: 340,
      calloutRotate: -3,
      calloutOffsetX: -245,
      calloutOffsetY: 46,
    },
    mobile: { x: "54%", y: 340 },
  },
  {
    id: "tech-talks",
    titleLine1: "TECH",
    titleLine2: "TALKS",
    description:
      "Senior students and alumni share what the tech industry really looks like.",
    date: "MAR",
    tag: "Talks",
    progressAt: 0.24,
    badgeType: "browser",
    desktop: {
      x: "32%",
      y: 600,
      calloutRotate: 2.5,
      calloutOffsetX: 155,
      calloutOffsetY: 44,
    },
    mobile: { x: "42%", y: 600 },
  },
  {
    id: "code-sprint",
    titleLine1: "CODE",
    titleLine2: "SPRINT",
    description:
      "A one-day hackathon — form a team, ship something, win prizes.",
    date: "JUN",
    tag: "Hackathon",
    progressAt: 0.42,
    badgeType: "cube",
    desktop: {
      x: "68%",
      y: 800,
      calloutRotate: -2,
      calloutOffsetX: -245,
      calloutOffsetY: 46,
    },
    mobile: { x: "58%", y: 800 },
  },
  {
    id: "club-fair",
    titleLine1: "CLUB",
    titleLine2: "FAIR",
    description: "Meet every CEIT club under one roof and find your people.",
    date: "SEP",
    tag: "Community",
    progressAt: 0.62,
    badgeType: "ticket",
    desktop: {
      x: "31%",
      y: 1030,
      calloutRotate: 2.5,
      calloutOffsetX: 155,
      calloutOffsetY: 44,
    },
    mobile: { x: "40%", y: 1030 },
  },
  {
    id: "farewell-night",
    titleLine1: "FAREWELL",
    titleLine2: "NIGHT",
    description: "Send off our graduating seniors with a night to remember.",
    date: "DEC",
    tag: "Farewell",
    progressAt: 0.78,
    badgeType: "star",
    desktop: {
      x: "59%",
      y: 1170,
      calloutRotate: -2,
      calloutOffsetX: -170,
      calloutOffsetY: 44,
    },
    mobile: { x: "56%", y: 1170 },
  },
];

// Desktop path (1440 x 1260) — starts at right portal, ends at left portal
const DESKTOP_PATH =
  "M 1416 120 " +
  "C 1270 155, 1135 225, 1015 330 " +
  "C 940 400, 995 495, 1065 460 " +
  "C 1125 430, 1085 350, 975 345 " +
  "C 780 340, 520 460, 460 600 " +
  "C 410 720, 840 700, 980 800 " +
  "C 1090 880, 520 920, 446 1030 " +
  "C 380 1125, 220 1170, 24 1170";

// Mobile path (430 x 1260) — starts at right portal, ends at left portal
const MOBILE_PATH =
  "M 414 140 " +
  "C 245 190, 90 250, 110 340 " +
  "C 130 430, 325 490, 310 600 " +
  "C 295 700, 105 720, 120 800 " +
  "C 135 880, 330 930, 310 1030 " +
  "C 290 1120, 140 1165, 16 1170";

function Portal({
  cx,
  cy,
  side,
  active,
}: {
  cx: number;
  cy: number;
  side: "right" | "left";
  active?: boolean;
}) {
  return (
    <motion.g
      initial={false}
      animate={{ scale: active ? 1.08 : 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      style={{ transformOrigin: `${cx}px ${cy}px` }}
    >
      <ellipse
        cx={cx}
        cy={cy}
        rx={18}
        ry={36}
        className="fill-white stroke-slate-900 dark:fill-slate-800 dark:stroke-slate-300"
        strokeWidth={3.5}
      />
      <ellipse
        cx={side === "right" ? cx - 2 : cx + 2}
        cy={cy}
        rx={10}
        ry={26}
        className="fill-blue-600 stroke-slate-900 dark:fill-blue-400 dark:stroke-slate-900"
        strokeWidth={2.5}
      />
    </motion.g>
  );
}

function StickerBadge({ type }: { type: EventMilestone["badgeType"] }) {
  const frameClass =
    "inline-flex h-9 w-9 md:h-11 md:w-11 shrink-0 items-center justify-center rounded-xl border-2 border-slate-900 shadow-[2px_3px_0px_#0f172a] dark:border-slate-700 dark:shadow-[2px_3px_0px_#020617]";

  if (type === "bulb") {
    return (
      <div className={`${frameClass} bg-[#FBBF24]`}>
        <svg viewBox="0 0 48 48" className="h-6 w-6 md:h-7 md:w-7" fill="none">
          <path
            d="M24 7C16.8 7 11 12.8 11 20C11 25.1 14 29.5 18.3 31.6V36H29.7V31.6C34 29.5 37 25.1 37 20C37 12.8 31.2 7 24 7Z"
            fill="#FFFFFF"
            stroke="#0f172a"
            strokeWidth="2.2"
          />
          <path
            d="M19 24C19 18 29 18 29 24C29 27 22 27 22 22"
            stroke="#2563eb"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <rect
            x="19"
            y="36"
            width="10"
            height="5"
            rx="1.5"
            fill="#2563eb"
            stroke="#0f172a"
            strokeWidth="2"
          />
        </svg>
      </div>
    );
  }

  if (type === "browser") {
    return (
      <div className={`${frameClass} bg-[#7CC8F8]`}>
        <div className="flex h-5 w-7 flex-col rounded-[3px] border border-slate-900 bg-blue-600">
          <div className="flex h-1.5 items-center gap-0.5 border-b border-slate-900 px-1">
            <span className="h-0.5 w-0.5 rounded-full bg-white" />
            <span className="h-0.5 w-0.5 rounded-full bg-white" />
          </div>
        </div>
      </div>
    );
  }

  if (type === "cube") {
    return (
      <div className={`${frameClass} -rotate-6 bg-[#1EE87A]`}>
        <span className="text-xs font-black tracking-tight text-slate-900 md:text-sm">
          {"</>"}
        </span>
      </div>
    );
  }

  if (type === "ticket") {
    return (
      <div className={`${frameClass} rotate-3 bg-[#7CC8F8]`}>
        <svg viewBox="0 0 48 48" className="h-6 w-6 md:h-7 md:w-7" fill="none">
          <path
            d="M7 15h34v18H7z"
            fill="#FFFFFF"
            stroke="#0f172a"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M17 15v18"
            stroke="#0f172a"
            strokeWidth="1.8"
            strokeDasharray="2.5 2.5"
            strokeLinecap="round"
          />
          <circle
            cx="33"
            cy="24"
            r="2"
            fill="#2563eb"
            stroke="#0f172a"
            strokeWidth="1.2"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className={`${frameClass} -rotate-3 bg-[#FBBF24]`}>
      <svg viewBox="0 0 48 48" className="h-6 w-6 md:h-7 md:w-7" fill="none">
        <path
          d="M24 6l5.4 11.2L42 18.6l-9 8.8 2.1 12.4L24 33.8 12.9 39.8 15 27.4 6 18.6l12.6-1.4z"
          fill="#FFFFFF"
          stroke="#0f172a"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function MilestoneNode({
  milestone,
  smoothProgress,
  isMobile,
}: {
  milestone: EventMilestone;
  smoothProgress: MotionValue<number>;
  isMobile: boolean;
}) {
  const leadWindow = 0.05;
  const [active, setActive] = useState(
    () => smoothProgress.get() >= milestone.progressAt - leadWindow
  );

  useMotionValueEvent(smoothProgress, "change", (v) => {
    setActive((prev) => {
      if (!prev && v >= milestone.progressAt - leadWindow) return true;
      if (prev && v < milestone.progressAt - leadWindow - 0.03) return false;
      return prev;
    });
  });

  const targetSize = isMobile ? 36 : 44;
  const targetGap = isMobile ? 6 : 10;
  const pos = isMobile ? milestone.mobile : milestone.desktop;

  const titleClass =
    "font-black uppercase tracking-[-0.03em] text-slate-900 dark:text-slate-100 text-2xl md:text-3xl lg:text-4xl leading-none";

  return (
    <div
      style={{ left: pos.x, top: pos.y }}
      className="absolute z-20 -translate-x-1/2 -translate-y-1/2 select-none"
    >
      <div className="relative flex flex-col items-center md:items-start">
        <div className="flex items-center">
          <span className={titleClass}>{milestone.titleLine1}</span>

          <motion.div
            initial={false}
            animate={
              active
                ? {
                    width: targetSize,
                    height: targetSize,
                    marginLeft: targetGap,
                    marginRight: targetGap,
                    opacity: 1,
                    scale: 1,
                  }
                : {
                    width: 0,
                    height: 0,
                    marginLeft: 0,
                    marginRight: 0,
                    opacity: 0,
                    scale: 0.4,
                  }
            }
            transition={{ duration: 0.4, ease: "backOut" }}
            className="flex shrink-0 items-center justify-center overflow-hidden"
          >
            <StickerBadge type={milestone.badgeType} />
          </motion.div>

          <span className={titleClass}>{milestone.titleLine2}</span>
        </div>

        {/* Shared card design for desktop and mobile */}
        <motion.div
          initial={false}
          animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{
            duration: 0.32,
            delay: active ? 0.08 : 0,
            ease: "easeOut",
          }}
          whileHover={{ scale: 1.03 }}
          style={
            isMobile
              ? { rotate: 0 }
              : {
                  left: milestone.desktop.calloutOffsetX,
                  top: milestone.desktop.calloutOffsetY,
                  rotate: milestone.desktop.calloutRotate,
                }
          }
          className={
            isMobile
              ? "z-30 mt-2.5 w-56 max-w-[82vw] rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-left shadow-[4px_4px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[4px_4px_0px_#020617]"
              : "absolute w-60 rounded-2xl border-2 border-slate-900 bg-white/95 px-4 py-3 shadow-[4px_4px_0px_#0f172a] backdrop-blur-xs dark:border-slate-700 dark:bg-slate-800/95 dark:shadow-[4px_4px_0px_#020617]"
          }
        >
          <div className="mb-1 flex items-center gap-2">
            <span className="rounded-full border border-slate-900 bg-[#7CC8F8] px-2 py-0.5 text-[12px] font-bold uppercase tracking-wider text-slate-900 dark:border-slate-600">
              {milestone.date}
            </span>
            <span className="text-[12px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              {milestone.tag}
            </span>
          </div>
          <p className="text-[12px] font-medium leading-snug text-slate-800 dark:text-slate-200">
            {milestone.description}
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default function ScrollJourney() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [endReached, setEndReached] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 100%", "end 60%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 22,
    mass: 0.4,
    restDelta: 0.001,
  });

  const activePath = isMobile ? MOBILE_PATH : DESKTOP_PATH;
  const viewBox = isMobile ? "0 0 430 1260" : "0 0 1440 1260";
  const lineLength = useTransform(smoothProgress, [0, 1], [0, 1]);

  useMotionValueEvent(smoothProgress, "change", (v) => {
    setEndReached(v >= 0.96);
  });

  const startPortal = isMobile ? { cx: 414, cy: 140 } : { cx: 1416, cy: 120 };
  const endPortal = isMobile ? { cx: 16, cy: 1170 } : { cx: 24, cy: 1170 };

  return (
    <div className="min-h-screen overflow-x-clip px-6 py-24 text-slate-900 transition-colors duration-300 dark:bg-slate-900 dark:text-slate-100">
      <ScrollReveal>
        <div className="text-center">
          <p className="mb-4 font-pixel text-[10px] uppercase tracking-widest text-blue-600 dark:text-blue-400">
            What's On
          </p>
          <h2 className="mb-6 text-4xl font-bold tracking-tight text-gray-900 dark:text-white md:text-5xl">
            Events Through the Year
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-gray-700 dark:text-gray-300">
            From the first hello to the last goodbye — here's the year,
            one milestone at a time.
          </p>
        </div>
      </ScrollReveal>

      {menuOpen && (
        <div className="fixed inset-x-0 top-[72px] z-30 flex flex-col gap-3 border-b-2 border-slate-900 bg-white px-6 py-5 dark:border-slate-700 dark:bg-slate-800 md:hidden">
          <a
            href="#work"
            onClick={() => setMenuOpen(false)}
            className="text-base font-bold"
          >
            Work
          </a>
          <a
            href="#about"
            onClick={() => setMenuOpen(false)}
            className="text-base font-bold"
          >
            About us
          </a>
          <a
            href="#contact"
            onClick={() => setMenuOpen(false)}
            className="text-base font-bold text-blue-600 dark:text-blue-400"
          >
            Let's Talk
          </a>
        </div>
      )}

      <main
        ref={containerRef}
        className="relative mx-auto h-[1260px] w-full max-w-[1440px]"
      >
        <svg
          viewBox={viewBox}
          fill="none"
          preserveAspectRatio="none"
          className="pointer-events-none h-full w-full"
        >
          <path
            d={activePath}
            className="stroke-blue-500 dark:stroke-blue-400"
            strokeOpacity={0.22}
            strokeWidth={isMobile ? 22 : 18}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <motion.path
            d={activePath}
            className="stroke-blue-500 dark:stroke-blue-400"
            strokeWidth={isMobile ? 22 : 18}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ pathLength: lineLength }}
          />

          <Portal cx={startPortal.cx} cy={startPortal.cy} side="right" active />
          <Portal
            cx={endPortal.cx}
            cy={endPortal.cy}
            side="left"
            active={endReached}
          />
        </svg>

        {EVENTS.map((event) => (
          <MilestoneNode
            key={event.id}
            milestone={event}
            smoothProgress={smoothProgress}
            isMobile={isMobile}
          />
        ))}
      </main>
    </div>
  );
}
