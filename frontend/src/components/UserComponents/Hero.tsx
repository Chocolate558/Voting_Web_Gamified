import { RotatingText } from '../../utils/RotatingText';
import ScrollReveal from '../../utils/ScrollReveal';
import type { MouseEvent } from "react";

interface HeroProps {
  toVotingPage?: (event: MouseEvent<HTMLElement>) => void;
  toGamePage?: (event: MouseEvent<HTMLElement>) => void;
}

export default function Hero({ toVotingPage, toGamePage }: HeroProps) {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center text-center px-4 py-12 sm:p-6 dark:bg-gray-950 transition-colors duration-300 mb-10">
      <ScrollReveal>
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold text-black dark:text-white mb-3 sm:mb-5 tracking-tight leading-tight">
          Welcome to the <span className="text-blue-600 dark:text-blue-400">CEIT</span> Family!
        </h1>
      </ScrollReveal>

      <ScrollReveal delay={0.15}>
        <h3 className="w-full max-w-md mx-auto text-xl sm:text-3xl md:text-4xl font-bold tracking-wide text-gray-800 dark:text-gray-300 mb-4 sm:mb-8">
          Inviting All{" "}
          <RotatingText
            words={["Teachers", "Seniors", "Juniors"]}
            className="text-amber-600 dark:text-amber-400"
          />
        </h3>
      </ScrollReveal>

      <ScrollReveal delay={0.25}>
        <p className="max-w-2xl text-base sm:text-lg md:text-xl leading-relaxed text-gray-800 dark:text-gray-300">
          As we embark on a new academic year, we invite our senior CEIT students to join us in welcoming the newest members of our major. Your experience, support, and leadership will help shape their first days — and strengthen the bonds of our department. Together, let’s build a thriving CEIT community.
        </p>
      </ScrollReveal>

      <ScrollReveal delay={0.35}>
        <div className="mt-8 sm:mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={toVotingPage}
            className="hero-btn w-full sm:w-auto px-7 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-pixel text-sm sm:text-base uppercase tracking-wider border-4 border-slate-900 dark:border-slate-200 shadow-[5px_5px_0px_#0f172a] dark:shadow-[5px_5px_0px_#cbd5e1] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer"
          >
            To Voting Page
          </button>

          <button
            type="button"
            onClick={toGamePage}
            className="hero-btn w-full sm:w-auto px-7 py-3.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-pixel text-sm sm:text-base uppercase tracking-wider border-4 border-slate-900 dark:border-slate-200 shadow-[5px_5px_0px_#0f172a] dark:shadow-[5px_5px_0px_#cbd5e1] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer"
          >
            Play Game
          </button>
        </div>
      </ScrollReveal>

      <span className='mb-30 sm:mb-15' />
    </section>
  );
}