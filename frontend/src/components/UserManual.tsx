import { Fragment, useState } from 'react';
import ScrollReveal from '../utils/ScrollReveal';

type Step = { title: string; description: string };

const VOTING_STEPS: Step[] = [
  {
    title: 'Sign In',
    description:
      'Open the Voting page and sign in with your student email. Every account is verified once — one person, one set of votes.',
  },
  {
    title: 'Browse the Categories',
    description:
      'Explore each award category and its nominees. Tap any nominee card to read their profile and submission details.',
  },
  {
    title: 'Cast Your Vote',
    description:
      'Pick your nominee and confirm. You can vote once per category, so choose the one that truly stood out.',
  },
  {
    title: 'Track the Results',
    description:
      'After voting closes, live results appear on the leaderboard. Come back to see who takes home the crown.',
  },
];

const GAME_STEPS: Step[] = [
  {
    title: 'Enter the Arcade',
    description:
      'Head to the game page and start any challenge. No downloads — every mini-game runs straight in your browser.',
  },
  {
    title: 'Complete Challenges',
    description:
      'Each challenge awards points based on your score. Daily challenges reset every 24 hours, so check back for fresh runs.',
  },
  {
    title: 'Climb the Leaderboard',
    description:
      'Points stack across all challenges. Climb the seasonal leaderboard and earn streak multipliers for playing consistently.',
  },
  {
    title: 'Redeem Rewards',
    description:
      'Spend your points in the reward shop — merch, vouchers, and exclusive event access. New drops land every week.',
  },
];

const STEP_COLORS = ['bg-[#7CC8F8]', 'bg-[#1EE87A]', 'bg-[#FBBF24]', 'bg-[#7CC8F8]'];

export default function UserManual() {
  const [tab, setTab] = useState<'voting' | 'game'>('voting');
  const steps = tab === 'voting' ? VOTING_STEPS : GAME_STEPS;

  return (
    <section
      id="manual"
      className="w-full bg-white px-6 py-24 transition-colors duration-300 dark:bg-slate-900"
    >
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <ScrollReveal>
          <div className="mb-10 text-center">
            <p className="mb-4 font-pixel text-[10px] uppercase tracking-widest text-blue-600 dark:text-blue-400">
              User Manual
            </p>
            <h2 className="mb-6 text-4xl font-bold tracking-tight text-gray-900 dark:text-white md:text-5xl">
              How It Works
            </h2>
            <p className="mx-auto max-w-xl text-lg text-gray-700 dark:text-gray-300">
              Two things to do this week — vote for your favorites, then play
              your way to rewards. Here&apos;s the quick guide.
            </p>
          </div>
        </ScrollReveal>

        {/* Tabs */}
        <ScrollReveal>
          <div className="mb-12 flex justify-center">
            <div
              role="tablist"
              aria-label="Manual sections"
              className="inline-flex gap-1 rounded-xl border-4 border-slate-900 bg-white p-1.5 shadow-[6px_6px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[6px_6px_0px_#020617]"
            >
              <button
                role="tab"
                aria-selected={tab === 'voting'}
                onClick={() => setTab('voting')}
                className={`rounded-lg px-5 py-2.5 font-pixel text-[11px] uppercase tracking-wider transition-colors ${
                  tab === 'voting'
                    ? 'bg-[#7CC8F8] text-slate-900 shadow-[2px_2px_0px_#0f172a]'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                Voting
              </button>
              <button
                role="tab"
                aria-selected={tab === 'game'}
                onClick={() => setTab('game')}
                className={`rounded-lg px-5 py-2.5 font-pixel text-[11px] uppercase tracking-wider transition-colors ${
                  tab === 'game'
                    ? 'bg-[#1EE87A] text-slate-900 shadow-[2px_2px_0px_#0f172a]'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                Play &amp; Earn
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Stepper */}
        <div>
          {steps.map((step, i) => (
            <ScrollReveal key={`${tab}-${i}`} delay={i * 0.08}>
              <div className="relative flex gap-5 pb-8 last:pb-0 mb-3">
                {/* Connector spine */}
                {i < steps.length - 1 && (
                  <span className="absolute bottom-0 left-7 top-17 border-l-2 border-dashed border-slate-400 dark:border-slate-600" />
                )}

                {/* Number badge */}
                <div
                  className={`relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border-2 border-slate-900 font-pixel text-sm text-slate-900 shadow-[3px_3px_0px_#0f172a] dark:border-slate-700 dark:shadow-[3px_3px_0px_#020617] ${STEP_COLORS[i % STEP_COLORS.length]}`}
                >
                  {String(i + 1).padStart(2, '0')}
                </div>

                {/* Step card */}
                <div className="flex-1 rounded-xl border-2 border-slate-900 bg-gray-50 p-5 shadow-[4px_4px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[4px_4px_0px_#020617]">
                  <h3 className="mb-1.5 text-lg font-bold text-slate-900 dark:text-slate-100">
                    {step.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                    {step.description}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* Points → Rewards loop (game tab only) */}
        {tab === 'game' && (
          <ScrollReveal>
            <div className="mt-10 rounded-xl border-4 border-slate-900 bg-white p-5 shadow-[6px_6px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[6px_6px_0px_#020617]">
              <p className="mb-4 font-pixel text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
                The Loop
              </p>
              <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                {['Play Challenges', 'Earn Points', 'Redeem Rewards'].map(
                  (label, i, arr) => (
                    <Fragment key={label}>
                      <div className="flex-1 rounded-lg border-2 border-slate-900 bg-[#1EE87A]/20 px-4 py-3 text-center text-sm font-bold text-slate-900 dark:border-slate-600 dark:text-slate-100">
                        {label}
                      </div>
                      {i < arr.length - 1 && (
                        <span className="hidden font-pixel text-slate-400 sm:block">
                          →
                        </span>
                      )}
                    </Fragment>
                  ),
                )}
              </div>
            </div>
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}