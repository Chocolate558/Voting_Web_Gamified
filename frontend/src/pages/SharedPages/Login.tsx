import { useState, type SubmitEvent } from "react";
import { motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router";
import { ApiError } from "../../api/apiClient";
import { EyeIcon, EyeDropperIcon } from "@heroicons/react/16/solid";
import { ArrowPathIcon } from "@heroicons/react/24/outline";
import { useAuth } from "../../components/auth/AuthContext";
// import { useAuth } from '../auth/AuthContext';

// change the background color of the card
// Loading when isLoading is true

interface LocationState {
  from?: string;
}

const ADMISSION_ID_REGEX = /^\d{2}\/\d{5}$/;
const PASSWORD_REGEX = /^\d{8}$/;

function getErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  return "Something went wrong. Please try again.";
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = (location.state as LocationState | null)?.from || "/voting";

  const [admissionId, setAdmissionId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    setIsLoading(true);
    e.preventDefault();
    if (
      !admissionId.trim() ||
      !password.trim() ||
      !ADMISSION_ID_REGEX.test(admissionId) ||
      !PASSWORD_REGEX.test(password)
    ) {
      setError("Enter Valid credentials to continue.");
      return;
    }

    try {
      await login({ admission_id: admissionId, password });
      navigate(redirectTo, { replace: true });
    } catch (error: any) {
      setError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  function backToHome() {
    navigate("/");
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 sm:px-6 py-10 bg-[#F4F1EA] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-md rounded-2xl p-4 sm:p-6 md:p-8 border-3 sm:border-4 border-slate-900 dark:border-slate-700 shadow-[6px_6px_0px_#0f172a] md:shadow-[10px_10px_0px_#0f172a] dark:shadow-[6px_6px_0px_#020617] md:dark:shadow-[10px_10px_0px_#020617]"
        style={{ backgroundColor: "#f1f5f9" }}
      >
        {/* Top Pixel Header Bar */}
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border-2 border-slate-900 bg-white px-4 py-2.5 shadow-[3px_3px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[3px_3px_0px_#020617]">
          <span className="font-pixel text-[11px] uppercase tracking-widest text-blue-600 dark:text-blue-400">
            AUTH // 01
          </span>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 border-2 border-slate-900 bg-[#B91832] dark:border-slate-600" />
            <span className="h-2.5 w-2.5 border-2 border-slate-900 bg-[#C2491D] dark:border-slate-600" />
            <span className="h-2.5 w-2.5 border-2 border-slate-900 bg-[#069494] dark:border-slate-600" />
          </div>
        </div>

        {/* Main Form Card */}
        <div className="rounded-xl border-2 border-slate-900 bg-white p-5 sm:p-6 shadow-[4px_4px_0px_#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:shadow-[4px_4px_0px_#020617]">
          <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-wide text-slate-900 dark:text-slate-100">
            Player Login
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            Sign in to cast your vote and enter the game session.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border-2 border-slate-900 bg-[#B91832]/15 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#B91832] dark:border-slate-600 dark:text-rose-300 shadow-[2px_2px_0px_#0f172a] dark:shadow-[2px_2px_0px_#020617]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-admissionId"
                className="block mb-1.5 font-pixel text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-900 dark:text-slate-200"
              >
                User ID
              </label>
              <input
                id="login-admissionId"
                type="text"
                autoComplete="admissionId"
                value={admissionId}
                onChange={(e) => setAdmissionId(e.target.value)}
                placeholder="BoLoteSee"
                className="w-full rounded-lg border-2 border-slate-900 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:shadow-[3px_3px_0px_#0f172a] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950 dark:focus:shadow-[3px_3px_0px_#020617] transition-shadow"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block mb-1.5 font-pixel text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-900 dark:text-slate-200"
              >
                Passcode
              </label>

              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border-2 border-slate-900 bg-slate-50 py-2.5 pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:shadow-[3px_3px_0px_#0f172a] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950 dark:focus:shadow-[3px_3px_0px_#020617] transition-shadow"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide passcode" : "Show passcode"}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  {showPassword ? (
                    <EyeDropperIcon className="h-4 w-4" strokeWidth={2.5} />
                  ) : (
                    <EyeIcon className="h-4 w-4" strokeWidth={2.5} />
                  )}
                </button>
              </div>
            </div>

            {/* Loading when isLoading is true */}
            <button
              type="submit"
              className="mt-2 w-full rounded-lg border-2 border-slate-900 bg-blue-500 px-4 py-3 font-pixel text-[11px] sm:text-xs uppercase tracking-widest text-white shadow-[3px_3px_0px_#0f172a] transition-all duration-150 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none dark:border-slate-600 dark:shadow-[3px_3px_0px_#020617]"
            >
              Start Session →
            </button>
          </form>
          
          {/* This is link component */}
          <div className="mt-5 pt-4 border-t-2 border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
            {isLoading ? (
              <ArrowPathIcon
                className="h-4 w-4 animate-spin"
                strokeWidth={2.5}
              />
            ) : (
              <button
                onClick={backToHome}
                className="font-pixel text-[10px] uppercase tracking-wider text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
              >
                ← Back to Home
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </main>
  );
}
