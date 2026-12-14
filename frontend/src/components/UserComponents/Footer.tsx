import { motion } from "framer-motion";
import logo from "../../assets/logo.png"
import type { MouseEvent } from "react";
import { SocialSvg } from "./NavBar";

const NAV_LINKS = [
  { label: "Schedule", href: "#schedule" },
  { label: "Clubs", href: "#clubs" },
  { label: "FAQ", href: "#faq" },
  { label: "Guide", href: "#guide" },
];

const SOCIALS = [
  { name: "Facebook", href: "https://youtube.com" },
  { name: "Telegram", href: "https://instagram.com" },
  { name: "GitHub", href: "https://github.com" },
  { name: "Discord", href: "https://discord.com" },
];

interface FooterProps {
  toVotingPage?: (event: MouseEvent<HTMLElement>) => void;
  toGamePage?: (event: MouseEvent<HTMLElement>) => void;
}

export default function Footer({ toVotingPage, toGamePage }: FooterProps) {
  return (
    <footer className="min-h-[60vh] w-full flex flex-col justify-between border-t-4 border-slate-900 dark:border-slate-700 bg-gray-100 dark:bg-gray-950 text-slate-900 dark:text-slate-100 px-4 sm:px-8 pt-10 pb-6 transition-colors duration-300">
      {/* Main Footer Grid */}
      <div className="mx-auto w-full max-w-6xl grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Brand Column */}
        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt="CEIT Logo"
              className="h-12 w-auto rounded-lg border-2 border-slate-900 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 shadow-[3px_3px_0px_#0f172a] dark:shadow-[3px_3px_0px_#020617]"
            />
            <div>
              <p className="font-pixel text-sm sm:text-base uppercase tracking-wider text-blue-600 dark:text-blue-400">
                CEIT Family
              </p>
              <p className="font-pixel text-[9px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Fresher Welcome Portal
              </p>
            </div>
          </div>

          <p className="max-w-md text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
            Building connections across teachers, seniors, and incoming juniors
            with shared stories, events, and campus traditions.
          </p>
        </div>

        {/* Navigation Links Column */}
        <div className="md:col-span-3 flex flex-col gap-3">
          <p className="font-pixel text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">
            Explore
          </p>
          <ul className="grid grid-cols-2 md:grid-cols-1 gap-2.5">
            {NAV_LINKS.map((link, idx) => (
              <li key={link.label}>
                <motion.a
                  href={link.href}
                  whileHover={{ x: 4 }}
                  transition={{ duration: 0.15 }}
                  className="inline-flex items-center gap-2 font-pixel text-xs uppercase tracking-wide text-slate-800 hover:text-blue-600 dark:text-slate-200 dark:hover:text-blue-400 transition-colors"
                >
                  <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                    0{idx + 1}
                  </span>
                  <span>{link.label}</span>
                </motion.a>
              </li>
            ))}
          </ul>
        </div>

        {/* Quick Actions & Socials Column */}
        <div className="md:col-span-4 flex flex-col gap-4">
          <p className="font-pixel text-[10px] uppercase tracking-widest text-blue-600 dark:text-blue-400">
            Jump In
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={toVotingPage}
              className="hero-btn px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-pixel text-[11px] uppercase tracking-wider border-2 border-slate-900 dark:border-slate-300 shadow-[4px_4px_0px_#0f172a] dark:shadow-[4px_4px_0px_#1e293b] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer"
            >
              To Voting Page
            </button>
            <button
              type="button"
              onClick={toGamePage}
              className="hero-btn px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-pixel text-[11px] uppercase tracking-wider border-2 border-slate-900 dark:border-slate-300 shadow-[4px_4px_0px_#0f172a] dark:shadow-[4px_4px_0px_#1e293b] active:translate-x-0.5 active:translate-y-0.5 transition-all cursor-pointer"
            >
              Play Game
            </button>
          </div>

          <div className="pt-1">
            <p className="mb-2.5 font-pixel text-[9px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Connect
            </p>
            <div className="grid grid-cols-4 gap-2 max-w-55">
              {SOCIALS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.name}
                  title={item.name}
                  className="flex h-9 items-center justify-center rounded-lg border-2 border-slate-900 bg-white text-slate-800 shadow-[3px_3px_0px_#0f172a] transition-all hover:-translate-y-0.5 hover:border-blue-600 hover:bg-blue-600 hover:text-white dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[3px_3px_0px_#020617] dark:hover:border-blue-500 dark:hover:bg-blue-500"
                >
                  <SocialSvg name={item.name} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="mx-auto w-full max-w-6xl mt-10 pt-4 border-t-2 border-slate-300 dark:border-slate-800 flex items-center justify-center gap-2 text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
          © {new Date().getFullYear()} Developed by Chocolate and Omelette. <br /> Built with React, Tailwind and Framer Motion.
        </p>
      </div>
    </footer>
  );
}