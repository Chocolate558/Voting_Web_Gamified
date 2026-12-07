import { useEffect, useState, useRef } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { ArrowLeftEndOnRectangleIcon, ArrowRightEndOnRectangleIcon } from "@heroicons/react/16/solid";
import logo from "../../assets/logo.png";
import { useAuth } from "../auth/AuthContext";
import { useNavigate } from "react-router";

const LINKS = [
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

const menu: Variants = {
  open: {
    width: "320px",
    height: "490px",
    top: "-16px",
    right: "-16px",
    transition: { duration: 0.75, type: "tween", ease: [0.76, 0, 0.24, 1] },
  },
  closed: {
    width: "0px",
    height: "0px",
    top: "-16px",
    right: "-16px",
    transition: {
      duration: 0.75,
      delay: 0.35,
      type: "tween",
      ease: [0.76, 0, 0.24, 1],
    },
  },
};

const menuLinks: Variants = {
  open: {
    transition: { staggerChildren: 0.07, delayChildren: 0.3 },
  },
  closed: {
    transition: { staggerChildren: 0.04, staggerDirection: -1 },
  },
};

const linkItem: Variants = {
  open: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
  closed: {
    opacity: 0,
    x: 24,
    transition: { duration: 0.2, ease: "easeIn" },
  },
};

const footerVariants: Variants = {
  open: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, delay: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
  closed: {
    opacity: 0,
    y: 16,
    transition: { duration: 0.2, ease: "easeIn" },
  },
};

// is pointer-events-none enough
export default function Navbar({ isLogin=true }: { isLogin?: boolean }) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const lastScrollY = useRef(0);
  const menuWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHasMounted(true);
    lastScrollY.current = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;

      setScrolled(currentY > 8);

      if (currentY <= 50 || open) {
        setHidden(false);
      } else if (delta > 5) {
        setHidden(true);
      } else if (delta < -5) {
        setHidden(false);
      }

      lastScrollY.current = currentY;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        menuWrapperRef.current &&
        !menuWrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function handleRoute() {
    if (isLogin) {
      navigate("/login");
    } else {
      await logout();
    }
  }

  return (
    <motion.header
      initial={{ y: "-100%", opacity: 0 }}
      animate={{
        y: hidden ? "-100%" : "0%",
        opacity: 1,
      }}
      transition={{
        y: {
          duration: hasMounted ? 0.3 : 1,
          ease: [0.22, 1, 0.36, 1],
        },
        opacity: {
          duration: 1,
          ease: [0.22, 1, 0.36, 1],
        },
      }}
      className={`sticky top-0 z-50 bg-bg/90 backdrop-blur-sm ${
        scrolled ? "" : ""
      }`}
    >
      <nav className="flex h-18 w-full items-center justify-between gap-4 px-5 sm:px-8">
        <img src={logo} alt="CEIT Logo" className="h-12 sm:h-14 w-auto" />

        {/* Right cluster */}
        <div className="flex items-center gap-3">
          {/* Desktop Light/Dark Toggle (hidden on mobile < 640px) */}
          <button
            onClick={handleRoute}
            type="button"
            className="pixel-btn hidden opacity-0 pointer-events-none: sm:flex sm:opacity-100 sm:pointer-events-auto items-center justify-center gap-2 w-28 h-10 relative z-70"
          >
            <span className="font-pixel text-[14px]">
              {isLogin ? "LOGIN" : "LOGOUT"}
            </span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                initial={{ opacity: 0, rotate: -25, scale: 0.85 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 25, scale: 0.85 }}
                transition={{ duration: 0.18 }}
                className="text-accent-3"
              >
                {
                  isLogin ? 
                  <ArrowRightEndOnRectangleIcon className="w-5 h-5" />:
                  <ArrowLeftEndOnRectangleIcon className="w-5 h-5" />
                }
              </motion.span>
            </AnimatePresence>
          </button>

          <div ref={menuWrapperRef} className="relative z-60">
            <motion.div
              className={`overflow-hidden absolute z-40 bg-slate-100 dark:bg-slate-900 ${
                open ? "border-4" : ""
              } border-slate-900 dark:border-slate-700 rounded-[22px] rounded-tr-none shadow-[8px_8px_0px_#0f172a] dark:shadow-[8px_8px_0px_#020617]`}
              variants={menu}
              animate={open ? "open" : "closed"}
              initial="closed"
            >
              <div className="flex h-full flex-col p-6">
                {/* Section label */}
                <p className="font-pixel text-[10px] uppercase tracking-widest text-blue-600 dark:text-blue-400">
                  Navigation
                </p>

                {/* Links */}
                <motion.ul
                  variants={menuLinks}
                  className="mt-8 flex flex-col gap-1"
                >
                  {LINKS.map((link, idx) => (
                    <motion.li key={link.label} variants={linkItem}>
                      <motion.a
                        href={link.href}
                        onClick={() => setOpen(false)}
                        tabIndex={open ? 0 : -1}
                        whileHover={{ x: 4 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="group flex items-center gap-3 py-2 font-pixel text-[13px] uppercase tracking-wide text-slate-800 transition-colors hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400"
                      >
                        <span className="font-mono text-[10px] text-slate-400 group-hover:text-blue-500 dark:text-slate-500">
                          0{idx + 1}
                        </span>
                        <span className="flex-1 text-2xl">{link.label}</span>
                        <span className="text-slate-300 opacity-0 transition-opacity group-hover:text-blue-500 group-hover:opacity-100 dark:text-slate-600">
                          →
                        </span>
                      </motion.a>
                    </motion.li>
                  ))}
                </motion.ul>

                {/* Spacer pushes mobile theme toggle & socials to bottom */}
                <div className="flex-1" />

                {/* Mobile-only Theme Toggle inside Menu */}
                <motion.div
                  variants={footerVariants}
                  className="mb-4 sm:hidden"
                >
                  <button
                    onClick={handleRoute}
                    type="button"
                    tabIndex={open ? 0 : -1}
                    className="flex w-full items-center justify-between rounded-lg border-2 border-slate-900 bg-white px-3.5 py-2.5 font-pixel text-xs uppercase text-slate-800 shadow-[3px_3px_0px_#0f172a] transition-all active:translate-x-0.5 active:translate-y-0.5 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[3px_3px_0px_#020617]"
                  >
                    <span className="font-pixel text-[14px]">
                      {isLogin ? "LOGIN" : "LOGOUT"}
                    </span>

                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        initial={{ opacity: 0, rotate: -25, scale: 0.85 }}
                        animate={{ opacity: 1, rotate: 0, scale: 1 }}
                        exit={{ opacity: 0, rotate: 25, scale: 0.85 }}
                        transition={{ duration: 0.18 }}
                        className="text-accent-3"
                      >
                        {
                          isLogin ? 
                          <ArrowRightEndOnRectangleIcon className="w-5 h-5" />:
                          <ArrowLeftEndOnRectangleIcon className="w-5 h-5" />
                        }
                      </motion.span>
                    </AnimatePresence>
                  </button>
                </motion.div>

                {/* Socials */}
                <motion.div
                  variants={footerVariants}
                  className="border-t-2 border-slate-300 pt-4 dark:border-slate-700"
                >
                  <p className="mb-3 font-pixel text-[9px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Connect
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {SOCIALS.map((item) => (
                      <a
                        key={item.name}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={item.name}
                        title={item.name}
                        tabIndex={open ? 0 : -1}
                        className="flex h-9 items-center justify-center rounded-lg border-2 border-slate-900 bg-white text-slate-800 shadow-[3px_3px_0px_#0f172a] transition-all hover:-translate-y-0.5 hover:border-blue-600 hover:bg-blue-600 hover:text-white dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[3px_3px_0px_#020617] dark:hover:border-blue-500 dark:hover:bg-blue-500"
                      >
                        <SocialSvg name={item.name} />
                      </a>
                    ))}
                  </div>
                </motion.div>
              </div>
            </motion.div>

            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
              aria-expanded={open}
              className="pixel-btn menu-btn relative z-60"
            >
              <motion.span
                animate={open ? { rotate: 45, y: 8 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="w-8 h-0.5 bg-black block origin-center"
              />
              <motion.span
                animate={
                  open ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }
                }
                transition={{ duration: 0.15, ease: "easeInOut" }}
                className="w-8 h-0.5 bg-black block"
              />
              <motion.span
                animate={open ? { rotate: -45, y: -8 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="w-8 h-0.5 bg-black block origin-center"
              />
            </button>
          </div>
        </div>
      </nav>
    </motion.header>
  );
}

function SocialSvg({ name }: { name: string }) {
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

