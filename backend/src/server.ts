import 'dotenv/config';
import express, { NextFunction, Request, Response } from "express";
import cors, { CorsOptions } from "cors";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.route";
import { authMiddleware } from "./middlewares/auth.middleware";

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
  ],
  exposedHeaders: ["Date", "ETag"],
  maxAge: 86400,
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.get("/", (_req: Request, res: Response) => {
  return res.status(200).json({ message: "Server is working." });
});

app.use(authMiddleware);
app.use("/api/auth", authRouter);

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