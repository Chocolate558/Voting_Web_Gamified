import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const PHRASES = ["faster", "cleaner", "with motion"];

export function RotatingText({
  words = PHRASES,
  interval = 2500,
  className = "",
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, interval);

    return () => clearInterval(timer);
  }, [words.length, interval]);

  return (
    <span className="inline-grid overflow-hidden align-bottom text-left min-w-[8.5ch]">
      <AnimatePresence mode="wait">
        <motion.span
          key={words[index]}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className={`col-start-1 row-start-1 inline-block whitespace-nowrap ${className}`}
        >
          {words[index].trim()}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}