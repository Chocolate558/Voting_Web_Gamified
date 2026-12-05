import { useState, type SubmitEvent } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate, Link } from 'react-router';
// import { useAuth } from '../auth/AuthContext';

// change the background color of the card

export default function LoginPage() {
  // const { login } = useAuth();
  const navigate = useNavigate();
  // const location = useLocation();

  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // const redirectTo =
  //   (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ||
  //   '/vote';

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!userName.trim() || !password.trim()) {
      setError('Enter both your credentials to continue.');
      return;
    }
    setError('');
    // login({ userName: userName.trim(), name: userName.split('@')[0] || 'Player One' });
    navigate("/voting", { replace: true });
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 sm:px-6 py-10 bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-md rounded-2xl p-4 sm:p-6 md:p-8 border-3 sm:border-4 border-slate-900 dark:border-slate-700 shadow-[6px_6px_0px_#0f172a] md:shadow-[10px_10px_0px_#0f172a] dark:shadow-[6px_6px_0px_#020617] md:dark:shadow-[10px_10px_0px_#020617]"
        style={{ backgroundColor: '#069494' }}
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
                htmlFor="login-userName"
                className="block mb-1.5 font-pixel text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-900 dark:text-slate-200"
              >
                Username
              </label>
              <input
                id="login-userName"
                type="text"
                autoComplete="username"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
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
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border-2 border-slate-900 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:shadow-[3px_3px_0px_#0f172a] dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950 dark:focus:shadow-[3px_3px_0px_#020617] transition-shadow"
              />
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-lg border-2 border-slate-900 bg-[#C2491D] px-4 py-3 font-pixel text-[11px] sm:text-xs uppercase tracking-widest text-white shadow-[3px_3px_0px_#0f172a] transition-all duration-150 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none dark:border-slate-600 dark:shadow-[3px_3px_0px_#020617]"
            >
              Start Session →
            </button>
          </form>

          <div className="mt-5 pt-4 border-t-2 border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
            <Link
              to="/"
              className="font-pixel text-[10px] uppercase tracking-wider text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
            >
              ← Back to Home
            </Link>
            {/* <span className="text-slate-500 dark:text-slate-400">
              Redirect: <code className="font-mono">{redirectTo}</code>
            </span> */}
          </div>
        </div>
      </motion.div>
    </main>
  );
}