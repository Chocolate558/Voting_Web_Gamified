import 'dotenv/config';
import express, { Request, Response } from "express";
import cors, { CorsOptions } from "cors";
import authRouter from "./routes/auth.route";

const app = express();

// change <here> with current website

const corsOptions: CorsOptions = {
  origin: function (origin: string | undefined, callback) {
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      "https://ceit-welcome-2025-ytu.netlify.app", // here
      "http://localhost:5173",
      "http://localhost:8888",
      "http://localhost:13092"
    ];

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      if (
        origin.includes("netlify.app") && // here
        process.env.NODE_ENV === "production"
      ) {
        return callback(null, true);
      }
      console.log("CORS blocked origin:", origin);
      return callback(new Error("Not allowed by CORS"), false);
    }
  },
  credentials: true,
  
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "Accept",
    "Origin",
    "X-Requested-With",
  ],
  exposedHeaders: ["Set-Cookie", "Date", "ETag"],
  maxAge: 86400, // 24 hours - iOS needs this for preflight cache
  optionsSuccessStatus: 204, // Some iOS clients prefer 204 instead of 200
};

app.use(express.json());
app.use(cors(corsOptions));
app.get("/", (req: Request, res: Response) => {
  console.log("Server is working");
  return res.status(200).json({ message: "Server is working." });
});
app.use("/api/auth/", authRouter);

app.listen(3000, () => {
  console.log(`Server is listening on http://localhost:${3000}`);
});
