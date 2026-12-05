import { motion } from "framer-motion";
import logo from "../../assets/logo.png"
import type { MouseEvent } from "react";

const NAV_LINKS = [
  { label: "Schedule", href: "#schedule" },
  { label: "Clubs", href: "#clubs" },
  { label: "FAQ", href: "#faq" },
  { label: "Guide", href: "#guide" },
];

const SOCIALS = [
  { name: "GitHub", href: "https://github.com" },
  { name: "Discord", href: "https://discord.com" },
  { name: "YouTube", href: "https://youtube.com" },
  { name: "Instagram", href: "https://instagram.com" },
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
                  <FooterSocialSvg name={item.name} />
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

function FooterSocialSvg({ name }: { name: string }) {
  switch (name) {
    case "GitHub":
      return (
        <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
          <path d="M12 .5a12 12 0 0 0-3.79 23.4c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.09 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z" />
        </svg>
      );
    case "Discord":
      return (
        <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
          <path d="M20.32 4.37a19.8 19.8 0 0 0-4.88-1.51.07.07 0 0 0-.08.04c-.21.38-.45.87-.61 1.25a18.27 18.27 0 0 0-5.48 0 12.64 12.64 0 0 0-.62-1.25.08.08 0 0 0-.08-.04A19.74 19.74 0 0 0 3.69 4.37a.07.07 0 0 0-.03.03C.53 9.09-.32 13.66.1 18.17a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.29 1.22-1.99a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1-.01-.13c.13-.1.25-.2.37-.3a.08.08 0 0 1 .08-.01c3.92 1.79 8.17 1.79 12.04 0a.08.08 0 0 1 .08.01c.12.1.25.2.37.3a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.89a.08.08 0 0 0-.04.11c.36.7.77 1.36 1.22 1.99a.08.08 0 0 0 .08.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.17-.83-9.7-3.54-13.77a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.15-1.08-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.21 0 2.17 1.1 2.15 2.42 0 1.34-.95 2.42-2.15 2.42Zm7.97 0c-1.18 0-2.15-1.08-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.21 0 2.17 1.1 2.15 2.42 0 1.34-.94 2.42-2.15 2.42Z" />
        </svg>
      );
    case "YouTube":
      return (
        <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.12C19.54 3.57 12 3.57 12 3.57s-7.54 0-9.4.51A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.12c1.86.51 9.4.51 9.4.51s7.54 0 9.4-.51a3 3 0 0 0 2.1-2.12A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.57V8.43L15.82 12 9.6 15.57Z" />
        </svg>
      );
    default:
      return (
        <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
        </svg>
      );
  }
}