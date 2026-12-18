import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "../../components/UserComponents/NavBar";
import { userApi } from "../../api/userApi";
import type { Candidate, CandidatePosition } from "../../api/adminApi";
import { useAuth } from "../../components/auth/AuthContext";

const SCALES = [1, 0.76, 0.56];
const BLURS = [0, 3, 6];
const OPACITIES = [1, 0.72, 0.45];
const Z_INDEX = [30, 20, 10];

const POSITIONS: CandidatePosition[] = ["king", "queen"];

type VoteModalState = "idle" | "loading" | "success" | "error";

export default function VotingPage() {
  const { user } = useAuth();
  const isTeacher = user?.role === "teacher";

  /* ------------------------------ data ------------------------------ */
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [voted, setVoted] = useState<Record<CandidatePosition, boolean>>({
    king: false,
    queen: false,
  });
  const [voting, setVoting] = useState(false);
  const [voteError, setVoteError] = useState<string | null>(null);

  /* ------------------------- vote modal state ----------------------- */
  const [modalState, setModalState] = useState<VoteModalState>("idle");
  const [modalError, setModalError] = useState<string | null>(null);

  /* ------------------ idempotency key bookkeeping ------------------- */
  // One stable key per vote *intent*. Reused across retries so the server
  // can recognise the same submission; cleared after a successful cast.
  const idemKeysRef = useRef<Record<string, string>>({});
  const getOrCreateIdemKey = (scope: string) => {
    if (!idemKeysRef.current[scope]) {
      idemKeysRef.current[scope] =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }
    return idemKeysRef.current[scope];
  };

  /* ---------------------------- ui state ---------------------------- */
  const [activePosition, setActivePosition] =
    useState<CandidatePosition>("king");
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [stageW, setStageW] = useState(360);
  const [cardW, setCardW] = useState(220);
  const [isMobile, setIsMobile] = useState(false);
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);

  /* ----------------------------- fetching --------------------------- */
  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const [candRes, voteRes] = await Promise.all([
          userApi.getCandidates(),
          userApi.getMyVotes(),
        ]);
        if (cancelled) return;

        setCandidates(candRes.data ?? []);
        const flags: Record<CandidatePosition, boolean> = {
          king: false,
          queen: false,
        };
        for (const v of voteRes ?? []) {
          if (v.position === "king" && v.has_voted) flags.king = true;
          if (v.position === "queen" && v.has_voted) flags.queen = true;
        }
        setVoted(flags);
      } catch (err: any) {
        if (!cancelled)
          setLoadError(err?.message ?? "Could not load candidates");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isTeacher]);

  /* ---------------- the list currently on screen -------------------- */
  const list = useMemo(
    () =>
      isTeacher
        ? candidates.filter((c) => c.category === activePosition)
        : candidates,
    [candidates, isTeacher, activePosition],
  );

  const total = list.length;
  const safeIndex = total ? ((index % total) + total) % total : 0;
  const active = total ? list[safeIndex] : undefined;

  useEffect(() => {
    setIndex(0);
    setDir(1);
  }, [activePosition, isTeacher]);

  /* --------------------------- responsive --------------------------- */
  useLayoutEffect(() => {
    if (!stageEl) return;

    const measure = () => {
      const w = stageEl.getBoundingClientRect().width;
      const mobile = window.innerWidth < 640;
      setStageW(w);
      setIsMobile(mobile);
      setCardW(
        mobile
          ? Math.min(340, Math.max(220, w * 0.84))
          : Math.min(340, Math.max(180, w * 0.38)),
      );
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stageEl);
    return () => ro.disconnect();
  }, [stageEl]);

  /* --------------------------- navigation --------------------------- */
  const go = (d: number) => {
    if (total < 2) return;
    setDir(d);
    setIndex((prev) => (prev + d + total) % total);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (total < 2) return;
      if (e.key === "ArrowLeft") {
        setDir(-1);
        setIndex((prev) => (prev - 1 + total) % total);
      } else if (e.key === "ArrowRight") {
        setDir(1);
        setIndex((prev) => (prev + 1) % total);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  /* -------------- shortest signed distance to active --------------- */
  const offsetOf = (i: number) => {
    if (!total) return 0;
    let d = i - safeIndex;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return d;
  };

  const xFor = (abs: number) => {
    if (abs === 0) return 0;
    if (isMobile) return abs === 1 ? stageW * 0.56 : stageW * 1.1;
    return abs === 1 ? cardW * 0.72 : cardW * 1.32;
  };

  /* ------------------------------ vote ------------------------------ */
  const currentPosition: CandidatePosition | undefined = isTeacher
    ? activePosition
    : active?.category;

  const alreadyVoted = isTeacher
    ? voted[activePosition]
    : voted.king || voted.queen;

  const busy = voting || modalState !== "idle";

  const handleVote = async () => {
    if (!active || alreadyVoted || busy) return;

    // One idempotency key per intended vote.
    // - Teacher: scope by position + candidate (king/queen are separate casts)
    // - Student: scope by candidate (only one cast total)
    const scope = isTeacher
      ? `teacher:${activePosition}:${active.candidate_id}:${active.category}`
      : `student:${active.candidate_id}:${active.category}`;
    const idemKey = getOrCreateIdemKey(scope);

    setVoting(true);
    setVoteError(null);
    setModalError(null);
    setModalState("loading");

    try {
      // userApi.vote must forward `idemKey` to the backend,
      // typically as the `Idempotency-Key` header.
      await userApi.vote(active.candidate_id, idemKey);

      // Success – this intent is done; drop the key so a future
      // (hypothetical) re-vote gets a fresh one.
      delete idemKeysRef.current[scope];

      if (currentPosition) {
        setVoted((prev) => ({ ...prev, [currentPosition]: true }));
      }

      setModalState("success");
      window.setTimeout(() => {
        setModalState("idle");
        setVoting(false);
      }, 1200);
    } catch (err: any) {
      console.log("error: ", err.message);
      const message = err?.message ?? "Vote failed, please try again";
      setVoteError(message);
      setModalError(message);
      setModalState("error");
      setVoting(false);
    }
  };

  const closeErrorModal = () => {
    setModalState("idle");
    setModalError(null);
  };

  /* ------------------------------ render ---------------------------- */
  return (
    <section className="relative max-h-screen w-screen pb-10 overflow-x-clip">
      <Navbar isLogin={false} />

      <main className="mx-auto w-full max-w-4xl px-4 flex flex-col">
        {/* ------------------------- loading ------------------------- */}
        {loading && (
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-300 border-t-blue-600" />
            <p className="font-pixel text-xs uppercase tracking-widest text-slate-500">
              Loading candidates…
            </p>
          </div>
        )}

        {/* --------------------------- error ------------------------- */}
        {!loading && loadError && (
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
            <p className="max-w-sm text-sm text-red-600">{loadError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg border-[3px] border-slate-900 bg-white px-4 py-2 font-pixel text-xs uppercase tracking-wider shadow-[4px_4px_0px_#0f172a] active:translate-x-0.5 active:translate-y-0.5"
            >
              Retry
            </button>
          </div>
        )}

        {/* --------------------------- empty ------------------------- */}
        {!loading && !loadError && total === 0 && (
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-2 text-center">
            <p className="font-pixel text-sm uppercase tracking-widest text-slate-600">
              {isTeacher
                ? `No ${activePosition} candidates yet`
                : "No candidates yet"}
            </p>
            <p className="text-xs text-slate-500">Please check back later.</p>
          </div>
        )}

        {/* -------------------------- content ------------------------ */}
        {!loading && !loadError && active && (
          <>
            {/* King / Queen tabs — teachers only (redesigned) */}
            {isTeacher && (
              <div className={`mx-auto ${isMobile ? "mt-6" : "mt-3"} w-full max-w-sm`}>
                <div
                  role="tablist"
                  aria-label="Candidate category"
                  className="grid grid-cols-2 gap-1.5 rounded-2xl border-[3px] border-slate-900 bg-slate-100 p-1.5 shadow-[4px_4px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-900 dark:shadow-[4px_4px_0px_#020617]"
                >
                  {POSITIONS.map((p) => {
                    const isActive = activePosition === p;
                    const hasVoted = voted[p];
                    const label = p === "king" ? "King" : "Queen";

                    return (
                      <button
                        key={p}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActivePosition(p)}
                        className={`relative flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 font-pixel text-xs uppercase tracking-wider transition-colors ${
                          isActive
                            ? "text-white"
                            : "text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="position-pill"
                            className="absolute inset-0 rounded-xl border-2 border-slate-900 bg-blue-600 dark:border-slate-300"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 32,
                            }}
                          />
                        )}
                        <span className="relative z-10">{label}</span>
                        {hasVoted && (
                          <span
                            className={`relative z-10 inline-flex items-center rounded-md px-1.5 py-0.5 text-[9px] font-bold tracking-normal ${
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                            }`}
                          >
                            ✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* candidate name */}
            <div
              className={`mt-1 flex flex-col items-center text-center`}
            >
              <div className="flex min-h-18 w-full items-center justify-center sm:min-h-22">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active.candidate_id}
                    initial={{ opacity: 0, y: dir > 0 ? 16 : -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: dir > 0 ? -16 : 16 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="flex flex-col items-center px-2"
                  >
                    <h2 className="text-xl font-bold uppercase leading-tight tracking-wide text-slate-800 sm:text-2xl md:text-[32px] dark:text-slate-200">
                      {active.name}
                    </h2>
                    <p className="mt-1 font-pixel text-[10px] uppercase tracking-widest text-blue-600 sm:text-[11px] dark:text-blue-400">
                      Roll Num {active.num || "null"}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* carousel */}
            <div ref={setStageEl} className="relative -mt-3">
              <div className="relative py-4 mask-[linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
                <div
                  aria-hidden
                  className="invisible mx-auto"
                  style={{ width: cardW, aspectRatio: "4 / 5" }}
                />

                {list.map((c, i) => {
                  const offset = offsetOf(i);
                  const abs = Math.min(Math.abs(offset), 2);
                  const isActive = offset === 0;
                  const targetOpacity =
                    isMobile && abs > 1 ? 0 : OPACITIES[abs];

                  return (
                    <div
                      key={c.candidate_id}
                      className="absolute inset-0 flex items-center justify-center"
                      style={{ zIndex: Z_INDEX[abs] }}
                    >
                      <motion.div
                        animate={{
                          x: Math.sign(offset) * xFor(abs),
                          scale: SCALES[abs],
                          opacity: targetOpacity,
                          filter: `blur(${BLURS[abs]}px)`,
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 240,
                          damping: 28,
                        }}
                        style={{ width: cardW }}
                        onClick={() => {
                          if (isActive) return;
                          setDir(Math.sign(offset));
                          setIndex(i);
                        }}
                        className={`relative shrink-0 will-change-transform ${
                          isActive ? "" : "cursor-pointer"
                        }`}
                      >
                        <div className="rounded-2xl border-[3px] border-slate-900 bg-white p-1.5 shadow-[6px_6px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[6px_6px_0px_#020617]">
                          <div className="relative overflow-hidden rounded-xl border-2 border-slate-900 dark:border-slate-700">
                            <img
                              src={c.imagepath}
                              alt={c.name}
                              draggable={false}
                              className="aspect-4/5 w-full select-none object-cover"
                            />
                            <span className="absolute left-2 top-2 rounded-md border-2 border-slate-900 px-2 py-0.5 font-pixel text-[10px] tracking-wider text-slate-900">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  );
                })}
              </div>

              {/* arrows */}
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous candidate"
                className="absolute left-0 top-1/2 z-40 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-xl border-[3px] border-slate-900 bg-white text-slate-900 shadow-[4px_4px_0px_#0f172a] transition-colors duration-150 hover:bg-blue-50 active:scale-95 sm:h-12 sm:w-12 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[4px_4px_0px_#020617] dark:hover:bg-slate-700"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M15 5L8 12L15 19"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="square"
                  />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next candidate"
                className="absolute right-0 top-1/2 z-40 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-xl border-[3px] border-slate-900 bg-white text-slate-900 shadow-[4px_4px_0px_#0f172a] transition-colors duration-150 hover:bg-blue-50 active:scale-95 sm:h-12 sm:w-12 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[4px_4px_0px_#020617] dark:hover:bg-slate-700"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M9 5L16 12L9 19"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="square"
                  />
                </svg>
              </button>
            </div>

            {/* dots */}
            <div className="mt-1 flex items-center justify-center gap-2">
              {list.map((c, i) => (
                <button
                  key={c.candidate_id}
                  type="button"
                  onClick={() => {
                    if (i === safeIndex) return;
                    setDir(i > safeIndex ? 1 : -1);
                    setIndex(i);
                  }}
                  aria-label={`Go to ${c.name}`}
                  className={`h-3 w-3 rounded-sm border-2 border-slate-900 transition-transform duration-150 dark:border-slate-600 ${
                    i === safeIndex
                      ? "scale-125 bg-blue-600"
                      : "bg-white hover:bg-slate-200 dark:bg-slate-700"
                  }`}
                />
              ))}
            </div>

            {/* vote */}
            <div className="mx-auto mt-5 flex w-full max-w-xs flex-col items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleVote}
                disabled={alreadyVoted || busy}
                className={`flex w-full items-center justify-center gap-2 rounded-xl border-[3px] px-6 py-3.5 font-pixel text-xs uppercase tracking-widest transition-all sm:text-sm ${
                  alreadyVoted
                    ? "cursor-not-allowed border-emerald-700/40 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300"
                    : busy
                      ? "cursor-wait border-slate-900 bg-blue-500 text-white shadow-[3px_3px_0px_#0f172a]"
                      : "cursor-pointer border-slate-900 bg-blue-600 text-white shadow-[5px_5px_0px_#0f172a] hover:-translate-y-0.5 hover:bg-blue-700 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_#0f172a] dark:border-slate-200 dark:shadow-[5px_5px_0px_#cbd5e1]"
                }`}
              >
                {alreadyVoted ? (
                  <>
                    <span aria-hidden="true">✓</span>
                    <span>
                      {isTeacher ? `${activePosition} voted` : "Vote submitted"}
                    </span>
                  </>
                ) : voting ? (
                  <span>Submitting…</span>
                ) : (
                  <span>
                    {isTeacher ? `Vote for ${activePosition}` : "Cast vote"}
                  </span>
                )}
              </button>

              {voteError && (
                <p className="text-center text-xs font-medium text-red-600">
                  {voteError}
                </p>
              )}
            </div>
          </>
        )}
      </main>

      {/* ---------------------- vote blocking modal ---------------------- */}
      <AnimatePresence>
        {modalState !== "idle" && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            // Block clicks on the page behind the modal
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className="w-full max-w-sm rounded-2xl border-[3px] border-slate-900 bg-white p-6 shadow-[8px_8px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[8px_8px_0px_#020617]"
            >
              {modalState === "loading" && (
                <div className="flex flex-col items-center gap-4 py-2">
                  <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-300 border-t-blue-600" />
                  <div className="text-center">
                    <p className="font-pixel text-xs uppercase tracking-widest text-slate-900 dark:text-slate-100">
                      Casting your vote
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Hang tight — don't close this window…
                    </p>
                  </div>
                </div>
              )}

              {modalState === "success" && (
                <div className="flex flex-col items-center gap-4 py-2">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 15 }}
                    className="grid h-12 w-12 place-items-center rounded-full bg-emerald-500 text-white"
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M5 13L9 17L19 7"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="square"
                      />
                    </svg>
                  </motion.div>
                  <div className="text-center">
                    <p className="font-pixel text-xs uppercase tracking-widest text-slate-900 dark:text-slate-100">
                      Vote cast!
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Your vote has been recorded.
                    </p>
                  </div>
                </div>
              )}

              {modalState === "error" && (
                <div className="flex flex-col items-center gap-4 py-2">
                  <div className="grid h-12 w-12 place-items-center rounded-full bg-red-500 text-white">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M6 6L18 18M18 6L6 18"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="square"
                      />
                    </svg>
                  </div>
                  <div className="text-center">
                    <p className="font-pixel text-xs uppercase tracking-widest text-slate-900 dark:text-slate-100">
                      Vote failed
                    </p>
                    <p className="mt-1 text-[11px] text-red-600">
                      {modalError ?? "Please try again."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={closeErrorModal}
                    className="mt-2 rounded-lg border-[3px] border-slate-900 bg-white px-4 py-2 font-pixel text-xs uppercase tracking-wider text-slate-900 shadow-[3px_3px_0px_#0f172a] active:translate-x-0.5 active:translate-y-0.5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:shadow-[3px_3px_0px_#020617]"
                  >
                    Close
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
