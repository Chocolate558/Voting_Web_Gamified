import { RotatingText } from './components/UserComponents/RotatingText';
import ScrollReveal from './components/UserComponents/ScrollReveal';
import type { MouseEvent } from "react";

interface NotAuthorizedProps {
  toHomePage?: (event: MouseEvent<HTMLElement>) => void;
  toLoginPage?: (event: MouseEvent<HTMLElement>) => void;
}

/** 5x7 pixel bitmaps for the digits we need. */
const DIGIT_PATTERNS: Record<string, string[]> = {
  "4": [
    "00100",
    "01100",
    "10100",
    "11111",
    "00100",
    "00100",
    "00100",
  ],
  "0": [
    "01110",
    "10001",
    "10001",
    "10001",
    "10001",
    "10001",
    "01110",
  ],
  "3": [
    "01110",
    "10001",
    "00001",
    "00110",
    "00001",
    "10001",
    "01110",
  ],
};

/** Small pixel padlock shown above the 403. */
const LOCK_PATTERN: string[] = [
  "0011100",
  "0100010",
  "0100010",
  "1111111",
  "1110111",
  "1110111",
  "1111111",
];

function PixelNumber({ value }: { value: string }) {
  return (
    <div
      role="img"
      aria-label={value}
      className="flex items-end justify-center gap-2 sm:gap-3 md:gap-4 select-none pointer-events-none"
    >
      {value.split("").map((char, digitIndex) => {
        const pattern = DIGIT_PATTERNS[char];
        if (!pattern) return null;

        const isAmber = char === "0";
        const filled = isAmber
          ? "bg-amber-500 dark:bg-amber-400"
          : "bg-blue-600 dark:bg-blue-400";

        return (
          <div
            key={`${char}-${digitIndex}`}
            className="grid grid-cols-5 gap-0.75 sm:gap-1 md:gap-1.5"
          >
            {pattern.flatMap((row, y) =>
              row.split("").map((cell, x) => (
                <div
                  key={`${y}-${x}`}
                  className={[
                    "h-2.5 w-2.5 sm:h-4 sm:w-4 md:h-5 md:w-5",
                    cell === "1" ? filled : "bg-transparent",
                  ].join(" ")}
                />
              ))
            )}
          </div>
        );
      })}
    </div>
  );
}

function PixelLock() {
  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-7 gap-0.75 sm:gap-1 select-none pointer-events-none mb-3 sm:mb-4 md:mb-5"
    >
      {LOCK_PATTERN.flatMap((row, y) =>
        row.split("").map((cell, x) => (
          <div
            key={`${y}-${x}`}
            className={[
              "h-1.5 w-1.5 sm:h-2 sm:w-2 md:h-2.5 md:w-2.5",
              cell === "1"
                ? "bg-blue-600 dark:bg-blue-400"
                : "bg-transparent",
            ].join(" ")}
          />
        ))
      )}
    </div>
  );
}

export default function NotAuthorized({
  toHomePage,
  toLoginPage,
}: NotAuthorizedProps) {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center text-center px-4 py-12 sm:p-6 dark:bg-gray-950 transition-colors duration-300 mb-10">
      {/* Pixel "screen" with the 403 */}
      <ScrollReveal>
        <div className="relative inline-flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 border-4 border-slate-900 dark:border-slate-200 bg-white dark:bg-gray-900 shadow-[5px_5px_0px_#0f172a] dark:shadow-[5px_5px_0px_#cbd5e1]">
          <PixelLock />
          <PixelNumber value="403" />

          {/* stray pixels */}
          <span className="absolute -top-2 -left-2 h-2 w-2 bg-blue-600 dark:bg-blue-400 animate-pulse" />
          <span className="absolute -bottom-2 -right-2 h-2 w-2 bg-amber-500 dark:bg-amber-400 animate-pulse" />
          <span className="absolute -top-2 -right-3 h-1.5 w-1.5 bg-slate-900 dark:bg-slate-200" />
          <span className="absolute -bottom-3 -left-3 h-1.5 w-1.5 bg-slate-900 dark:bg-slate-200" />
        </div>
      </ScrollReveal>

      <ScrollReveal delay={0.15}>
        <h1 className="mt-8 sm:mt-10 text-3xl sm:text-5xl md:text-6xl font-bold text-black dark:text-white mb-3 sm:mb-5 tracking-tight leading-tight">
          Oops! This Page Is{" "}
          <span className="text-blue-600 dark:text-blue-400">Off Limits</span>
        </h1>
      </ScrollReveal>

      <ScrollReveal delay={0.25}>
        <h3 className="w-full max-w-md mx-auto text-xl sm:text-3xl md:text-4xl font-bold tracking-wide text-gray-800 dark:text-gray-300 mb-4 sm:mb-8">
          It&apos;s{" "}
          <RotatingText
            words={["locked", "restricted", "private", "invite-only"]}
            className="text-amber-600 dark:text-amber-400"
          />
        </h3>
      </ScrollReveal>

      <ScrollReveal delay={0.35}>
        <p className="max-w-2xl text-base sm:text-lg md:text-xl leading-relaxed text-gray-800 dark:text-gray-300">
          You don&apos;t have permission to view this page. It may be reserved
          for a different account, a CEIT admin, or members only. Try signing in
          with an authorized account — or head back home, the CEIT community is
          still right where you left it.
        </p>
      </ScrollReveal>

      <ScrollReveal delay={0.45}>
        <div className="mt-8 sm:mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={toHomePage}
            className="hero-btn w-full sm:w-auto px-7 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-pixel text-sm sm:text-base uppercase tracking-wider border-4 border-slate-900 dark:border-slate-200 shadow-[5px_5px_0px_#0f172a] dark:shadow-[5px_5px_0px_#cbd5e1] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer"
          >
            Back to Home
          </button>

          <button
            type="button"
            onClick={toLoginPage}
            className="hero-btn w-full sm:w-auto px-7 py-3.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-pixel text-sm sm:text-base uppercase tracking-wider border-4 border-slate-900 dark:border-slate-200 shadow-[5px_5px_0px_#0f172a] dark:shadow-[5px_5px_0px_#cbd5e1] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer"
          >
            Sign In
          </button>
        </div>
      </ScrollReveal>
    </section>
  );
}