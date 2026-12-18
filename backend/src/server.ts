import "dotenv/config";
import express, { NextFunction, Request, Response } from "express";
import cors, { CorsOptions } from "cors";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.route";
import adminRouter from "./routes/admin.route";
import votesRouter from "./routes/vote.route";
import { authMiddleware, requireAuth } from "./middlewares/auth.middleware";
import { requireAdminAccess } from "./middlewares/admin.middleware";
import candidateRouter from "./routes/candidate.route";
import supabase from "./config/supabase.config";
import { fetchCandidatesForVoters } from "./services/candidate.service";
import { castVote } from "./services/vote.service";

const app = express();

// Needed so express-rate-limit sees the real client IP behind a proxy (Netlify).
app.set("trust proxy", 1);

const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      process.env.FRONTEND_URL,
      "http://localhost:5173",
      "http://localhost:3000",
      "http://localhost:13092",
    ].filter(Boolean) as string[];

    if (allowedOrigins.includes(origin)) return callback(null, true);

    // Allow *.netlify.app previews in production, but validate the hostname.
    if (process.env.NODE_ENV === "production") {
      try {
        const { hostname } = new URL(origin);
        if (hostname === "netlify.app" || hostname.endsWith(".netlify.app")) {
          return callback(null, true);
        }
      } catch {
        /* malformed origin — fall through */
      }
    }

    console.log("CORS blocked origin:", origin);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "Accept",
    "Origin",
    "X-Requested-With",
    "Idempotency-Key",
  ],
  exposedHeaders: ["Date", "ETag"],
  maxAge: 86400,
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.get("/", async (_req: Request, res: Response) => {
  await castVote(
    "fe9d10a3-e122-45e8-85ea-418a84eff08e",
    "126fbdfe-b2ab-4696-835c-0aecb24fb923"
  );

  return res.status(200).json({ message: "Server is working." });
});

app.use(authMiddleware);
app.use("/api/auth", authRouter);
app.use("/api/admin", requireAuth, requireAdminAccess, adminRouter);
app.use("/api/candidates", candidateRouter);
app.use("/api/votes", requireAuth, votesRouter); //
// app.use("/api/results", resultRouter); // public read when closed

// 404
app.use((_req: Request, res: Response) => {
  return res.status(404).json({ message: "Not found." });
});

// Central error handler (must be last, must have 4 args).
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled error:", err);
  const status = err?.status ?? err?.statusCode ?? 500;
  const message = err?.message ?? "Internal server error.";
  return res.status(status).json({ message });
});

const PORT = Number(process.env.PORT) || 3001;
app.listen(PORT, () => {
  console.log(`Server is listening on http://localhost:${PORT}`);
});
